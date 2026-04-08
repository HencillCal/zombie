const axios = require('axios');

const PANEL      = process.env.PTERO_URL  || 'https://public.lordeagle.tech';
const APP_KEY    = process.env.PTERO_APP_KEY;
const CLIENT_KEY = process.env.PTERO_CLIENT_KEY;
const NODE_ID    = 1;
const NEST_ID    = 5;
const EGG_ID     = 15;
const EMAIL_DOMAIN = 'lordeagle.tech';

// ── Plans ────────────────────────────────────────────────────────────────────
const PLANS = {
    unli:  { memory: 0,     disk: 0,      cpu: 0,   label: 'Unlimited' },
    '2gb': { memory: 2048,  disk: 20480,  cpu: 200, label: '2 GB RAM' },
    '4gb': { memory: 4096,  disk: 40960,  cpu: 300, label: '4 GB RAM' },
    '6gb': { memory: 6144,  disk: 61440,  cpu: 400, label: '6 GB RAM' },
    '8gb': { memory: 8192,  disk: 81920,  cpu: 500, label: '8 GB RAM' },
    '10gb':{ memory: 10240, disk: 102400, cpu: 600, label: '10 GB RAM' },
};

// ── Helpers ──────────────────────────────────────────────────────────────────
const appH   = () => ({ Authorization: `Bearer ${APP_KEY}`,    Accept: 'application/json', 'Content-Type': 'application/json' });
const clientH = () => ({ Authorization: `Bearer ${CLIENT_KEY}`, Accept: 'application/json', 'Content-Type': 'application/json' });

function genPassword(username) {
    const base    = username.slice(0, 4).replace(/[^a-zA-Z]/g, 'x');
    const capped  = base.charAt(0).toUpperCase() + base.slice(1).toLowerCase();
    const digits  = String(Math.floor(1000 + Math.random() * 9000));
    const symbols = ['!', '@', '#', '$'];
    const sym     = symbols[Math.floor(Math.random() * symbols.length)];
    return capped + digits + sym;
}

function fmtErr(err) {
    return err?.response?.data?.errors?.[0]?.detail
        || err?.response?.data?.error
        || err.message
        || 'Unknown error';
}

async function getAllPages(url) {
    let results = [], page = 1;
    while (true) {
        const { data } = await axios.get(`${url}${url.includes('?') ? '&' : '?'}per_page=100&page=${page}`, { headers: appH() });
        results.push(...data.data);
        if (data.meta.pagination.current_page >= data.meta.pagination.total_pages) break;
        page++;
    }
    return results;
}

async function findFreeAllocation() {
    const allocs = await getAllPages(`${PANEL}/api/application/nodes/${NODE_ID}/allocations`);
    const free = allocs.find(a => !a.attributes.assigned);
    if (!free) throw new Error('No free allocations on the node. Please add more ports in the panel.');
    return free.attributes.id;
}

async function findServerByName(name) {
    const servers = await getAllPages(`${PANEL}/api/application/servers`);
    return servers.find(s => s.attributes.name.toLowerCase() === name.toLowerCase()) || null;
}

async function findUserByUsername(username) {
    const { data } = await axios.get(
        `${PANEL}/api/application/users?filter[username]=${encodeURIComponent(username)}&per_page=50`,
        { headers: appH() }
    );
    return data.data.find(u => u.attributes.username.toLowerCase() === username.toLowerCase()) || null;
}

// ── Plugin handler ───────────────────────────────────────────────────────────
let eagleplug = async (m, { conn, command, text, reply, isPrimaryOwner, prefix }) => {
    if (!isPrimaryOwner) return reply(`❌ This command is restricted to the main bot owner only.`);
    if (!APP_KEY || !CLIENT_KEY) return reply(`❌ Pterodactyl API keys not configured (PTERO_APP_KEY / PTERO_CLIENT_KEY).`);

    const args = (text || '').trim().split(/\s+/).filter(Boolean);

    // ── ptcreate <plan> <username> <whatsapp> ────────────────────────────────
    if (command === 'ptcreate') {
        if (args.length < 3) {
            return reply(
                `❌ *Usage:* ${prefix}ptcreate <plan> <username> <whatsapp>\n\n` +
                `*Plans:* ${Object.entries(PLANS).map(([k,v])=>`\`${k}\` (${v.label})`).join(', ')}\n\n` +
                `*Example:* ${prefix}ptcreate 2gb eagle 254717459770`
            );
        }

        const [plan, username, rawWa] = args;
        const planCfg = PLANS[plan.toLowerCase()];
        if (!planCfg) {
            return reply(`❌ Unknown plan \`${plan}\`\n\nAvailable: ${Object.keys(PLANS).join(', ')}`);
        }

        const email    = `${username}@${EMAIL_DOMAIN}`;
        const password = genPassword(username);
        const waJid    = rawWa.replace(/[^0-9]/g, '') + '@s.whatsapp.net';

        await reply(`⏳ Creating *${username}* on plan *${planCfg.label}*...`);

        try {
            // 1. Create panel user
            const { data: userRes } = await axios.post(`${PANEL}/api/application/users`, {
                username,
                email,
                first_name: username,
                last_name:  'User',
                password,
                root_admin: false,
                language:   'en',
            }, { headers: appH() });
            const userId = userRes.attributes.id;

            // 2. Free allocation
            const allocationId = await findFreeAllocation();

            // 3. Create server
            const serverName = `${username}-${plan.toLowerCase()}`;
            await axios.post(`${PANEL}/api/application/servers`, {
                name:         serverName,
                user:         userId,
                egg:          EGG_ID,
                docker_image: 'ghcr.io/parkervcp/yolks:nodejs_23',
                startup:      'if [[ -d .git ]] && [[ {{AUTO_UPDATE}} == "1" ]]; then git pull; fi; if [[ ! -z ${NODE_PACKAGES} ]]; then /usr/local/bin/npm install ${NODE_PACKAGES}; fi; if [[ ! -z ${UNNODE_PACKAGES} ]]; then /usr/local/bin/npm uninstall ${UNNODE_PACKAGES}; fi; if [ -f /home/container/package.json ]; then /usr/local/bin/npm install; fi; /usr/local/bin/${CMD_RUN};',
                environment: {
                    GIT_ADDRESS:    '',
                    BRANCH:         'main',
                    USERNAME:       '',
                    ACCESS_TOKEN:   '',
                    CMD_RUN:        'npm start',
                },
                limits: {
                    memory: planCfg.memory,
                    swap:   0,
                    disk:   planCfg.disk,
                    io:     500,
                    cpu:    planCfg.cpu,
                },
                feature_limits: {
                    databases:   5,
                    backups:     3,
                    allocations: 1,
                },
                allocation: { default: allocationId },
            }, { headers: appH() });

            const msg =
                `🎉 *Panel Account Created!*\n\n` +
                `🌐 Panel: ${PANEL}\n` +
                `👤 Username: *${username}*\n` +
                `📧 Email: \`${email}\`\n` +
                `🔑 Password: \`${password}\`\n` +
                `📦 Plan: *${planCfg.label}*\n` +
                `🖥️ Server: *${serverName}*\n\n` +
                `_Login with your email & password at the panel URL above._`;

            // Send full credentials only to the specified WhatsApp number
            await conn.sendMessage(waJid, { text: msg });
            await reply(
                `✅ *Account created successfully!*\n\n` +
                `👤 Username: *${username}*\n` +
                `📦 Plan: *${planCfg.label}*\n` +
                `🖥️ Server: *${serverName}*\n\n` +
                `📲 Credentials sent to +${rawWa.replace(/[^0-9]/g,'')}`
            );

        } catch (err) {
            console.error('[PTERO CREATE]', err?.response?.data || err.message);
            await reply(`❌ *Creation failed:*\n\`${fmtErr(err)}\``);
        }
        return;
    }

    // ── ptaddserver <plan> <username> ────────────────────────────────────────
    if (command === 'ptaddserver') {
        if (args.length < 2) {
            return reply(
                `❌ *Usage:* ${prefix}ptaddserver <plan> <username>\n\n` +
                `*Plans:* ${Object.entries(PLANS).map(([k,v])=>`\`${k}\` (${v.label})`).join(', ')}\n\n` +
                `*Example:* ${prefix}ptaddserver 4gb eagle`
            );
        }

        const [plan, username] = args;
        const planCfg = PLANS[plan.toLowerCase()];
        if (!planCfg) return reply(`❌ Unknown plan \`${plan}\`\nAvailable: ${Object.keys(PLANS).join(', ')}`);

        await reply(`⏳ Adding *${planCfg.label}* server for *${username}*...`);

        try {
            const user = await findUserByUsername(username);
            if (!user) return reply(`❌ User *${username}* not found. Create them first with ${prefix}ptcreate.`);

            const userId       = user.attributes.id;
            const allocationId = await findFreeAllocation();
            const serverName   = `${username}-${plan.toLowerCase()}`;

            await axios.post(`${PANEL}/api/application/servers`, {
                name:         serverName,
                user:         userId,
                egg:          EGG_ID,
                docker_image: 'ghcr.io/parkervcp/yolks:nodejs_23',
                startup:      'if [[ -d .git ]] && [[ {{AUTO_UPDATE}} == "1" ]]; then git pull; fi; if [[ ! -z ${NODE_PACKAGES} ]]; then /usr/local/bin/npm install ${NODE_PACKAGES}; fi; if [[ ! -z ${UNNODE_PACKAGES} ]]; then /usr/local/bin/npm uninstall ${UNNODE_PACKAGES}; fi; if [ -f /home/container/package.json ]; then /usr/local/bin/npm install; fi; /usr/local/bin/${CMD_RUN};',
                environment: {
                    GIT_ADDRESS:  '',
                    BRANCH:       'main',
                    USERNAME:     '',
                    ACCESS_TOKEN: '',
                    CMD_RUN:      'npm start',
                },
                limits: {
                    memory: planCfg.memory,
                    swap:   0,
                    disk:   planCfg.disk,
                    io:     500,
                    cpu:    planCfg.cpu,
                },
                feature_limits: { databases: 5, backups: 3, allocations: 1 },
                allocation: { default: allocationId },
            }, { headers: appH() });

            await reply(
                `✅ *Server added!*\n\n` +
                `👤 User: *${username}*\n` +
                `🖥️ Server: *${serverName}*\n` +
                `📦 Plan: *${planCfg.label}*`
            );
        } catch (err) {
            console.error('[PTERO ADDSERVER]', err?.response?.data || err.message);
            await reply(`❌ *Failed to add server:*\n\`${fmtErr(err)}\``);
        }
        return;
    }

    // ── ptadmin <username> <whatsapp> ────────────────────────────────────────
    if (command === 'ptadmin') {
        if (args.length < 2) {
            return reply(
                `❌ *Usage:* ${prefix}ptadmin <username> <whatsapp>\n\n` +
                `*Example:* ${prefix}ptadmin adminuser 254717459770\n\n` +
                `_Creates an admin account and sends login credentials to the WhatsApp number._`
            );
        }

        const [username, rawWa] = args;
        const email    = `${username}@${EMAIL_DOMAIN}`;
        const password = genPassword(username);
        const waJid    = rawWa.replace(/[^0-9]/g, '') + '@s.whatsapp.net';

        await reply(`⏳ Creating admin account for *${username}*...`);

        try {
            await axios.post(`${PANEL}/api/application/users`, {
                username,
                email,
                first_name: username,
                last_name:  'Admin',
                password,
                root_admin: true,
                language:   'en',
            }, { headers: appH() });

            const msg =
                `👑 *Admin Panel Account Created!*\n\n` +
                `🌐 Panel: ${PANEL}\n` +
                `👤 Username: *${username}*\n` +
                `📧 Email: \`${email}\`\n` +
                `🔑 Password: \`${password}\`\n` +
                `🛡️ Role: *Administrator*\n\n` +
                `_Login with your email & password at the panel URL above._`;

            await conn.sendMessage(waJid, { text: msg });
            await reply(
                `✅ *Admin account created!*\n\n` +
                `👤 Username: *${username}*\n` +
                `🛡️ Role: *Administrator*\n\n` +
                `📲 Credentials sent to +${rawWa.replace(/[^0-9]/g,'')}`
            );
        } catch (err) {
            console.error('[PTERO ADMIN]', err?.response?.data || err.message);
            await reply(`❌ *Failed to create admin:*\n\`${fmtErr(err)}\``);
        }
        return;
    }

    // ── ptstatus <server name> ───────────────────────────────────────────────
    if (command === 'ptstatus') {
        if (!args[0]) return reply(`❌ Usage: ${prefix}ptstatus <server-name>`);
        const name = args.join(' ');
        try {
            const server = await findServerByName(name);
            if (!server) return reply(`❌ Server *${name}* not found.`);
            const id = server.attributes.identifier;
            const { data } = await axios.get(`${PANEL}/api/client/servers/${id}/resources`, { headers: clientH() });
            const s   = data.attributes;
            const res = s.resources;
            const mb  = b => (b / 1024 / 1024).toFixed(0);
            await reply(
                `📊 *${name}*\n\n` +
                `🔘 State: *${s.current_state.toUpperCase()}*\n` +
                `🖥️ CPU:   ${res.cpu_absolute.toFixed(1)}%\n` +
                `💾 RAM:   ${mb(res.memory_bytes)} MB\n` +
                `💿 Disk:  ${mb(res.disk_bytes)} MB\n` +
                `📡 Net↑:  ${mb(res.network_tx_bytes)} MB  ↓: ${mb(res.network_rx_bytes)} MB`
            );
        } catch (err) {
            await reply(`❌ Status failed: ${fmtErr(err)}`);
        }
        return;
    }

    // ── ptrestart <server name> ──────────────────────────────────────────────
    if (command === 'ptrestart') {
        if (!args[0]) return reply(`❌ Usage: ${prefix}ptrestart <server-name>`);
        const name = args.join(' ');
        try {
            const server = await findServerByName(name);
            if (!server) return reply(`❌ Server *${name}* not found.`);
            const id = server.attributes.identifier;
            await axios.post(`${PANEL}/api/client/servers/${id}/power`, { signal: 'restart' }, { headers: clientH() });
            await reply(`🔄 Server *${name}* is restarting...`);
        } catch (err) {
            await reply(`❌ Restart failed: ${fmtErr(err)}`);
        }
        return;
    }

    // ── ptreset <username> [newpassword] ─────────────────────────────────────
    if (command === 'ptreset') {
        if (!args[0]) return reply(`❌ Usage: ${prefix}ptreset <username> [newpassword]`);
        const [username, customPw] = args;
        const newPassword = customPw || genPassword(username);
        try {
            const user = await findUserByUsername(username);
            if (!user) return reply(`❌ User *${username}* not found.`);
            const u = user.attributes;
            await axios.patch(`${PANEL}/api/application/users/${u.id}`, {
                username:   u.username,
                email:      u.email,
                first_name: u.first_name,
                last_name:  u.last_name,
                password:   newPassword,
                root_admin: u.root_admin,
                language:   u.language,
            }, { headers: appH() });
            await reply(`✅ Password reset for *${username}*\n\n🔑 New Password: \`${newPassword}\``);
        } catch (err) {
            await reply(`❌ Reset failed: ${fmtErr(err)}`);
        }
        return;
    }

    // ── ptdelete server <name> / user <username> ─────────────────────────────
    if (command === 'ptdelete') {
        const [type, ...parts] = args;
        const name = parts.join(' ');
        if (!type || !name) {
            return reply(`❌ Usage:\n${prefix}ptdelete server <name>\n${prefix}ptdelete user <username>`);
        }

        if (type === 'server') {
            try {
                const server = await findServerByName(name);
                if (!server) return reply(`❌ Server *${name}* not found.`);
                await axios.delete(`${PANEL}/api/application/servers/${server.attributes.id}`, { headers: appH() });
                await reply(`✅ Server *${name}* deleted.`);
            } catch (err) {
                await reply(`❌ Delete failed: ${fmtErr(err)}`);
            }

        } else if (type === 'user') {
            try {
                const user = await findUserByUsername(name);
                if (!user) return reply(`❌ User *${name}* not found.`);
                await axios.delete(`${PANEL}/api/application/users/${user.attributes.id}`, { headers: appH() });
                await reply(`✅ User *${name}* deleted.`);
            } catch (err) {
                await reply(`❌ Delete failed: ${fmtErr(err)}`);
            }

        } else {
            return reply(`❌ Type must be \`server\` or \`user\`\n${prefix}ptdelete server <name>\n${prefix}ptdelete user <username>`);
        }
        return;
    }

    // ── ptlist users / servers ───────────────────────────────────────────────
    if (command === 'ptlist') {
        const type = (args[0] || '').toLowerCase();

        if (type === 'users') {
            try {
                const users = await getAllPages(`${PANEL}/api/application/users`);
                if (!users.length) return reply(`📭 No users found.`);
                const list = users.map((u, i) => {
                    const a = u.attributes;
                    return `${i + 1}. *${a.username}* | ${a.email} | ID: ${a.id}`;
                }).join('\n');
                await reply(`👥 *Panel Users (${users.length}):*\n\n${list}`);
            } catch (err) {
                await reply(`❌ Failed: ${fmtErr(err)}`);
            }

        } else if (type === 'servers') {
            try {
                const servers = await getAllPages(`${PANEL}/api/application/servers`);
                if (!servers.length) return reply(`📭 No servers found.`);
                const list = servers.map((s, i) => {
                    const a = s.attributes;
                    const ram = a.limits.memory === 0 ? 'Unli' : `${a.limits.memory}MB`;
                    return `${i + 1}. *${a.name}* | RAM: ${ram} | ${a.status || 'installed'}`;
                }).join('\n');
                await reply(`🖥️ *Panel Servers (${servers.length}):*\n\n${list}`);
            } catch (err) {
                await reply(`❌ Failed: ${fmtErr(err)}`);
            }

        } else {
            return reply(`❌ Usage: ${prefix}ptlist users OR ${prefix}ptlist servers`);
        }
        return;
    }
};

eagleplug.command = ['ptcreate', 'ptaddserver', 'ptadmin', 'ptstatus', 'ptrestart', 'ptreset', 'ptdelete', 'ptlist'];
eagleplug.tags    = ['owner'];
eagleplug.help    = [
    'ptcreate <plan> <username> <whatsapp>',
    'ptaddserver <plan> <username>',
    'ptadmin <username> <whatsapp>',
    'ptstatus <server>',
    'ptrestart <server>',
    'ptreset <username> [password]',
    'ptdelete server/user <name>',
    'ptlist users|servers',
];

module.exports = eagleplug;
