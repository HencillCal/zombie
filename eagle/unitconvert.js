const CONVERSIONS = {
    // Length
    km_mi: [v => v * 0.621371, 'km → miles'],
    mi_km: [v => v * 1.60934, 'miles → km'],
    m_ft:  [v => v * 3.28084, 'm → feet'],
    ft_m:  [v => v / 3.28084, 'feet → m'],
    cm_in: [v => v / 2.54, 'cm → inches'],
    in_cm: [v => v * 2.54, 'inches → cm'],
    // Weight
    kg_lb: [v => v * 2.20462, 'kg → lbs'],
    lb_kg: [v => v / 2.20462, 'lbs → kg'],
    g_oz:  [v => v / 28.3495, 'g → oz'],
    oz_g:  [v => v * 28.3495, 'oz → g'],
    // Temperature
    c_f:   [v => v * 9/5 + 32, '°C → °F'],
    f_c:   [v => (v - 32) * 5/9, '°F → °C'],
    c_k:   [v => v + 273.15, '°C → K'],
    k_c:   [v => v - 273.15, 'K → °C'],
    // Speed
    kmh_mph: [v => v * 0.621371, 'km/h → mph'],
    mph_kmh: [v => v * 1.60934, 'mph → km/h'],
    ms_kmh:  [v => v * 3.6, 'm/s → km/h'],
    kmh_ms:  [v => v / 3.6, 'km/h → m/s'],
    // Data
    mb_gb: [v => v / 1024, 'MB → GB'],
    gb_mb: [v => v * 1024, 'GB → MB'],
    gb_tb: [v => v / 1024, 'GB → TB'],
    tb_gb: [v => v * 1024, 'TB → GB'],
}

const ALIASES = {
    kilometer:'km', kilometres:'km', kilometre:'km', kilometers:'km',
    mile:'mi', miles:'mi',
    meter:'m', meters:'m', metre:'m', metres:'m',
    foot:'ft', feet:'ft',
    centimeter:'cm', centimeters:'cm', centimetre:'cm',
    inch:'in', inches:'in',
    kilogram:'kg', kilograms:'kg', kilo:'kg',
    pound:'lb', pounds:'lb', lbs:'lb',
    gram:'g', grams:'g',
    ounce:'oz', ounces:'oz',
    celsius:'c', fahrenheit:'f', kelvin:'k',
    'km/h':'kmh', 'mph':'mph', 'm/s':'ms',
    megabyte:'mb', megabytes:'mb',
    gigabyte:'gb', gigabytes:'gb',
    terabyte:'tb', terabytes:'tb',
}

let eagleplug = async (m, { reply, args, prefix }) => {
    if (!args || args.length < 3) return reply(
        `🔄 *Unit Converter*\n\n` +
        `Usage: _${prefix}convert <value> <from> <to>_\n\n` +
        `Examples:\n` +
        `_${prefix}convert 100 km mi_\n` +
        `_${prefix}convert 37 celsius fahrenheit_\n` +
        `_${prefix}convert 75 kg lbs_\n` +
        `_${prefix}convert 50 mb gb_\n\n` +
        `Supported: length, weight, temperature, speed, data`
    )

    const value = parseFloat(args[0])
    if (isNaN(value)) return reply('❌ First argument must be a number.')

    let from = args[1].toLowerCase()
    let to = args[2].toLowerCase()
    from = ALIASES[from] || from
    to = ALIASES[to] || to

    const key = `${from}_${to}`
    const conv = CONVERSIONS[key]
    if (!conv) return reply(`❌ Conversion *${from} → ${to}* not supported.\n\nUse _${prefix}convert_ to see examples.`)

    const result = conv[0](value)
    const label = conv[1]
    const formatted = Number.isInteger(result) ? result : parseFloat(result.toFixed(4))

    reply(
        `🔄 *Unit Converter*\n\n` +
        `📥 *Input:* ${value} ${from}\n` +
        `📤 *Result:* ${formatted} ${to}\n` +
        `📋 *Type:* ${label}`
    )
}

eagleplug.command = ['convert', 'unitconvert', 'calc_unit']
eagleplug.tags = ['tools']
eagleplug.help = ['convert <value> <from> <to>']

module.exports = eagleplug
