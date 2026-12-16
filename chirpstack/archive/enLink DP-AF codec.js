// Synetica enLink DP/AF Codec for Chirpstack v3 and v4
// 16 Dec 2026 (FW Ver:7.29)
// https://github.com/synetica/enlink-decoder

// Uplink Data
var ENLINK_TEMP = 0x01;
var ENLINK_RH = 0x02;

// Temperature probe 1 (DPT)
var ENLINK_TEMP_PROBE1 = 0x17;
var ENLINK_TEMP_PROBE_IN_BAND_DURATION_S_1 = 0x1A;
var ENLINK_TEMP_PROBE_IN_BAND_ALARM_COUNT_1 = 0x1D;
var ENLINK_TEMP_PROBE_LOW_DURATION_S_1 = 0x20;
var ENLINK_TEMP_PROBE_LOW_ALARM_COUNT_1 = 0x23;
var ENLINK_TEMP_PROBE_HIGH_DURATION_S_1 = 0x26;
var ENLINK_TEMP_PROBE_HIGH_ALARM_COUNT_1 = 0x29;

var ENLINK_DIFF_PRESSURE = 0X2C;
var ENLINK_AIR_FLOW = 0x2D;

// Optional KPI values that can be included in the uplink
var ENLINK_CPU_TEMP_DEP = 0x40;
var ENLINK_BATT_STATUS = 0x41;
var ENLINK_BATT_VOLT = 0x42;
var ENLINK_RX_RSSI = 0x43;
var ENLINK_RX_SNR = 0x44;
var ENLINK_RX_COUNT = 0x45;
var ENLINK_TX_TIME = 0x46;
var ENLINK_TX_POWER = 0x47;
var ENLINK_TX_COUNT = 0x48;
var ENLINK_POWER_UP_COUNT = 0x49;
var ENLINK_USB_IN_COUNT = 0x4A;
var ENLINK_LOGIN_OK_COUNT = 0x4B;
var ENLINK_LOGIN_FAIL_COUNT = 0x4C;
var ENLINK_CPU_TEMP = 0x4E;

var ENLINK_STATUS = 0xFE;

var ENLINK_SYS_INFO = 0x00;    // System Information. The next byte is its ID
var SYSID_FW_VER = 0x00;       // ID of the firmware version

// --------------------------------------------------------------------------------------
// Downlink reply message Header and ACK/NAK
var ENLINK_HEADER = 0xA5;
var ENLINK_ACK = 0x06;
var ENLINK_NACK = 0x15;

// Downlink reply message values
var ENLINK_SEND_SYS_INFO = 0x00;   // Firmware version request, A5 01 00
var ENLINK_SET_ANT_GAIN = 0x01;
var ENLINK_SET_PUBLIC = 0x02;
var ENLINK_SET_APPEUI = 0x05;   // 8 bytes
var ENLINK_SET_APPKEY = 0x06;   // 16 bytes
var ENLINK_SET_ADR = 0x07;
var ENLINK_SET_DUTY_CYCLE = 0x08;
var ENLINK_SET_MSG_ACK = 0x09;
var ENLINK_SET_TX_PORT = 0x0A;
var ENLINK_SET_DR_INDEX = 0x0B;   // Data Rate Index 0~6
var ENLINK_SET_TX_INDEX = 0x0C;   // Data Rate Index 0~10
var ENLINK_SET_POW_INDEX = 0x0D;   // Data Rate Index 0~6
var ENLINK_SET_RX_PORT = 0x0E;
var ENLINK_SET_JC_INTERVAL = 0x0F;    // Join Check Interval
var ENLINK_SET_JC_PKT_TYPE = 0x10;    // Join Check Packet Type
var ENLINK_SET_ATI_MIN = 0x11;
var ENLINK_SET_ATI_MAX = 0x12;
var ENLINK_SET_FULL_PKT_MUL = 0x13;
var ENLINK_SET_WELL_DEFAULT = 0x14;
var ENLINK_SET_KPI_INCLUDES_DIRECT = 0x15;
var ENLINK_SET_KPI_INCLUDES_INDEX = 0x16;

// Diff Press/ Air Flow Settings
var ENLINK_DP_PKT_INC = 0x3F;
var ENLINK_DP_AUTO_ZERO = 0x40;
var ENLINK_DP_SET_DELTA = 0x41;

var ENLINK_REBOOT = 0xFF;

// --------------------------------------------------------------------------------------
// Convert binary value bit to Signed 8 bit
function S8(bin) {
    var num = bin & 0xFF;
    if (0x80 & num)
        num = -(0x0100 - num);
    return num;
}

// Convert binary value bit to Signed 16 bit
function S16(bin) {
    var num = bin & 0xFFFF;
    if (0x8000 & num)
        num = -(0x010000 - num);
    return num;
}
// Useful conversion functions
// S16 -> U16
function U16(ival) {
    if (isNaN(ival) === false) {
        if (ival < 0) {
            ival = ival + 65536;
        }
    }
    return ival;
}
// S32 -> U32 convertIntToDWord
function U32(ival) {
    if (isNaN(ival) === false) {
        if (ival < 0) {
            ival = ival + 4294967296;
        }
    }
    return ival;
}
// U32 -> S32 convertDWordToInt
function S32(ival) {
    if (isNaN(ival) === false) {
        if (ival > 2147483647) {
            ival = ival - 4294967296;
        }
    }
    return ival;
}
// Convert 4 IEEE754 bytes
function fromF32(byte0, byte1, byte2, byte3) {
    var bits = (byte0 << 24) | (byte1 << 16) | (byte2 << 8) | (byte3);
    var sign = ((bits >>> 31) === 0) ? 1.0 : -1.0;
    var e = ((bits >>> 23) & 0xff);
    var m = (e === 0) ? (bits & 0x7fffff) << 1 : (bits & 0x7fffff) | 0x800000;
    var f = sign * m * Math.pow(2, e - 150);
    return parseFloat(f.toFixed(3));
}
function bytesToHex(bytes) {
    var result = "";
    for (var i = 0; i < bytes.length; i += 1) {
        result += ('0' + (bytes[i]).toString(16).toUpperCase() + ' ').slice(-3);
    }
    return result.trim();
}
function hex(data) {
    return ('0' + data.toString(16).toUpperCase()).slice(-2);
}
// --------------------------------------------------------------------------------------
// Function to decode enLink Messages
function decodeTelemetry(data) {
    var obj = new Object();

    for (var i = 0; i < data.length; i++) {
        switch (data[i]) {
            // Parse Sensor Message Parts
            case ENLINK_TEMP: // Temperature
                obj.temp_c = (S16((data[i + 1] << 8) | (data[i + 2]))) / 10;
                //obj.temp_f = ((obj.temp_c * 9 / 5) + 32);
                i += 2;
                break;
            case ENLINK_RH: // Humidity %rH
                obj.humidity = (data[i + 1]);
                i += 1;
                break;

            case ENLINK_TEMP_PROBE1:
                if (i + 2 >= data.length) { // cut short: no value
                    obj.error = "Error at index " + i + "  Byte value " + data[i];
                    i = data.length;
                    break;
                }
                obj.temp_probe_1 = S16((data[i + 1] << 8 | data[i + 2])) / 10;
                i += 2;
                break;
            case ENLINK_TEMP_PROBE_IN_BAND_DURATION_S_1:
                if (i + 4 >= data.length) { // cut short: no value
                    obj.error = "Error at index " + i + "  Byte value " + data[i];
                    i = data.length;
                    break;
                }
                /* Cumulative detection time u32 */
                obj.temp_probe_in_band_duration_s_1 =
                    U32((data[i + 1] << 24) | (data[i + 2] << 16) | (data[i + 3] << 8) | (data[i + 4]));
                i += 4;
                break;
            case ENLINK_TEMP_PROBE_IN_BAND_ALARM_COUNT_1:
                if (i + 2 >= data.length) { // cut short: no value
                    obj.error = "Error at index " + i + "  Byte value " + data[i];
                    i = data.length;
                    break;
                }
                /* In band alarm events u16 */
                obj.temp_probe_in_band_alarm_count_1 = U16((data[i + 1] << 8) | (data[i + 2]));
                i += 2;
                break;
            case ENLINK_TEMP_PROBE_LOW_DURATION_S_1:
                if (i + 4 >= data.length) { // cut short: no value
                    obj.error = "Error at index " + i + "  Byte value " + data[i];
                    i = data.length;
                    break;
                }
                /* Cumulative detection time u32 */
                obj.temp_probe_low_duration_s_1 =
                    U32((data[i + 1] << 24) | (data[i + 2] << 16) | (data[i + 3] << 8) | (data[i + 4]));
                i += 4;
                break;
            case ENLINK_TEMP_PROBE_LOW_ALARM_COUNT_1:
                if (i + 2 >= data.length) { // cut short: no value
                    obj.error = "Error at index " + i + "  Byte value " + data[i];
                    i = data.length;
                    break;
                }
                /* Low alarm events u16 */
                obj.temp_probe_low_alarm_count_1 = U16((data[i + 1] << 8) | (data[i + 2]));
                i += 2;
                break;
            case ENLINK_TEMP_PROBE_HIGH_DURATION_S_1:
                if (i + 4 >= data.length) { // cut short: no value
                    obj.error = "Error at index " + i + "  Byte value " + data[i];
                    i = data.length;
                    break;
                }
                /* Cumulative detection time u32 */
                obj.temp_probe_high_duration_s_1 =
                    U32((data[i + 1] << 24) | (data[i + 2] << 16) | (data[i + 3] << 8) | (data[i + 4]));
                i += 4;
                break;
            case ENLINK_TEMP_PROBE_HIGH_ALARM_COUNT_1:
                if (i + 2 >= data.length) { // cut short: no value
                    obj.error = "Error at index " + i + "  Byte value " + data[i];
                    i = data.length;
                    break;
                }
                /* High alarm events u16 */
                obj.temp_probe_high_alarm_count_1 = U16((data[i + 1] << 8) | (data[i + 2]));
                i += 2;
                break;

            case ENLINK_DIFF_PRESSURE: // 4 bytes F32, +/- 5000 Pa
                obj.dp_pa = fromF32(data[i + 1], data[i + 2], data[i + 3], data[i + 4]);
                i += 4;
                break;
            case ENLINK_AIR_FLOW: // 4 bytes F32, 0 -> 100m/s
                obj.af_mps = fromF32(data[i + 1], data[i + 2], data[i + 3], data[i + 4]);
                i += 4;
                break;

            // < -------------------------------------------------------------------------------->
            // Optional KPIs
            case ENLINK_CPU_TEMP_DEP:    // Optional from April 2020
                obj.cpu_temp_dep = data[i + 1] + (Math.round(data[i + 2] * 100 / 256) / 100);
                i += 2;
                break;
            case ENLINK_CPU_TEMP:    // New for April 2020 Ver: 4.9
                obj.cpu_temp = (S16((data[i + 1] << 8) | (data[i + 2]))) / 10;
                i += 2;
                break;
            case ENLINK_BATT_STATUS:
                obj.batt_status = data[i + 1];
                i += 1;
                break;
            case ENLINK_BATT_VOLT:
                //obj.batt_v = U16((data[i + 1] << 8) | (data[i + 2])) / 1000;
                obj.batt_mv = U16((data[i + 1] << 8) | (data[i + 2]));
                i += 2;
                break;
            case ENLINK_RX_RSSI:
                obj.rx_rssi = S16((data[i + 1] << 8) | (data[i + 2]));
                i += 2;
                break;
            case ENLINK_RX_SNR:
                obj.rx_snr = S8(data[i + 1]);
                i += 1;
                break;
            case ENLINK_RX_COUNT:
                obj.rx_count = U16((data[i + 1] << 8) | (data[i + 2]));
                i += 2;
                break;
            case ENLINK_TX_TIME:
                obj.tx_time_ms = U16((data[i + 1] << 8) | (data[i + 2]));
                i += 2;
                break;
            case ENLINK_TX_POWER:
                obj.tx_power_dbm = S8(data[i + 1]);
                i += 1;
                break;
            case ENLINK_TX_COUNT:
                obj.tx_count = U16((data[i + 1] << 8) | (data[i + 2]));
                i += 2;
                break;
            case ENLINK_POWER_UP_COUNT:
                obj.power_up_count = U16((data[i + 1] << 8) | (data[i + 2]));
                i += 2;
                break;
            case ENLINK_USB_IN_COUNT:
                obj.usb_in_count = U16((data[i + 1] << 8) | (data[i + 2]));
                i += 2;
                break;
            case ENLINK_LOGIN_OK_COUNT:
                obj.login_ok_count = U16((data[i + 1] << 8) | (data[i + 2]));
                i += 2;
                break;
            case ENLINK_LOGIN_FAIL_COUNT:
                obj.login_fail_count = U16((data[i + 1] << 8) | (data[i + 2]));
                i += 2;
                break;
            // < -------------------------------------------------------------------------------->
            case ENLINK_STATUS:
                var sensor_id = (data[i + 1]);
                var status_id = (data[i + 2]);
                var status_val = U16((data[i + 3] << 8) | data[i + 4]);
                if (obj.status) {
                obj.status.push([sensor_id, status_id, status_val]);
                } else {
                obj.status = [[sensor_id, status_id, status_val]];
                }
                i += 4;
                break;

            case ENLINK_SYS_INFO:
                // Firmware version, from v7.20: in the first uplink after power-up, and in the next data uplink after the downlink A5 01 00
                if ((data[i + 1] === SYSID_FW_VER) && (i + 3 < data.length)) {
                    obj.fw_version = data[i + 2] + "." + ('0' + data[i + 3]).slice(-2);
                    i += 3;
                    break;
                }
                // Any other System Information is not decoded: it falls through to the error below

            default: // something is wrong with data
                obj.error = "Error at index " + i + "  Byte value " + data[i];
                i = data.length;
                break;
        }
    }
    return obj;
}

// --------------------------------------------------------------------------------------
// Function to decode enLink response to downlink message
function decodeStdResponse(data) {
    var obj = {};
    for (var i = 0; i < data.length; i++) {
        switch (data[i]) {
            // Parse reply from device following a downlink command
            case ENLINK_HEADER:
                if (data[i + 1] == ENLINK_ACK) {
                    obj.reply = "ACK";
                } else if (data[i + 1] == ENLINK_NACK) {
                    obj.reply = "NACK";
                } else {
                    obj.reply = "Reply parse failure";
                }
                if (i + 2 >= data.length) {
                    obj.reply = "Error: Reply has no command byte. Data: " + bytesToHex(data);
                    i = data.length;
                    break;
                }

                if (data[i + 2] == ENLINK_SEND_SYS_INFO) {
                    // Only the ACK carries the version: A5 06 00 <major> <minor>. A NACK with 0x00, A5 15 00, is the reply to an unknown command
                    if (data[i + 1] == ENLINK_ACK && i + 4 < data.length) {
                        obj.command = "Device Firmware Version: " + data[i + 3] + "." + (data[i + 4] < 10 ? "0" : "") + data[i + 4];
                    } else {
                        obj.command = "Unknown command";
                    }
                } else if (data[i + 2] == ENLINK_SET_ANT_GAIN) {
                    obj.command = "Set Antenna Gain";
                } else if (data[i + 2] == ENLINK_SET_PUBLIC) {
                    obj.command = "Set Public";
                } else if (data[i + 2] == ENLINK_SET_APPEUI) {
                    obj.command = "Set AppEUI";
                } else if (data[i + 2] == ENLINK_SET_APPKEY) {
                    obj.command = "Set AppKEY";
                } else if (data[i + 2] == ENLINK_SET_ADR) {
                    obj.command = "Set ADR";
                } else if (data[i + 2] == ENLINK_SET_DUTY_CYCLE) {
                    obj.command = "Set Duty Cycle";
                } else if (data[i + 2] == ENLINK_SET_MSG_ACK) {
                    obj.command = "Set Message Confirmation";
                } else if (data[i + 2] == ENLINK_SET_TX_PORT) {
                    obj.command = "Set TX Port";
                } else if (data[i + 2] == ENLINK_SET_DR_INDEX) {
                    obj.command = "Set Data Rate";
                } else if (data[i + 2] == ENLINK_SET_TX_INDEX) {
                    obj.command = "Set TX Interval";
                } else if (data[i + 2] == ENLINK_SET_POW_INDEX) {
                    obj.command = "Set TX Power";
                } else if (data[i + 2] == ENLINK_SET_RX_PORT) {
                    obj.command = "Set RX Port";
                } else if (data[i + 2] == ENLINK_SET_JC_INTERVAL) {
                    obj.command = "Set Join Check Interval";
                } else if (data[i + 2] == ENLINK_SET_JC_PKT_TYPE) {
                    obj.command = "Set Join Check Packet Type";
                } else if (data[i + 2] == ENLINK_SET_ATI_MIN) {
                    obj.command = "Set ATI Min";
                } else if (data[i + 2] == ENLINK_SET_ATI_MAX) {
                    obj.command = "Set ATI Max";
                } else if (data[i + 2] == ENLINK_SET_FULL_PKT_MUL) {
                    obj.command = "Set Full Packet Multiplier";
                } else if (data[i + 2] == ENLINK_SET_WELL_DEFAULT) {
                    obj.command = "Set WELL defaults";
                } else if (data[i + 2] == ENLINK_SET_KPI_INCLUDES_DIRECT) {
                    obj.command = "Set KPI Includes";
                } else if (data[i + 2] == ENLINK_SET_KPI_INCLUDES_INDEX) {
                    obj.command = "Set KPI Includes";
                    
                } else if (data[i + 2] == ENLINK_DP_PKT_INC) {
                    obj.command = "Set DP/AF packet includes";
                } else if (data[i + 2] == ENLINK_DP_AUTO_ZERO) {
                    obj.command = "DP/AF trigger Auto-Zero process";
                } else if (data[i + 2] == ENLINK_DP_SET_DELTA) {
                    obj.command = "Set DP/AF delta offset";

                } else if (data[i + 2] == ENLINK_REBOOT) {
                    obj.command = "Reboot";
                } else {
                    obj.command = "Unknown command 0x" + hex(data[i + 2]);
                }

                i = data.length;
                break;

            default: // Ignore this message
                i = data.length;
                break;
        }
    }
    return obj;
}

// --------------------------------------------------------------------------------------
// Function to switch between Telemetry or downlink reply
function enlinkDecode(bytes) {
    // Ignore empty payloads
    if (bytes) {
        if (bytes.length === 0) {
            return { message: "Is zero length" };
        }
        // Ignore single byte Join-Check payloads (Nov 2022)
        if (bytes.length === 1) {
            return { message: "Is single byte (Join Check possibly)" };
        }
    } else {
        return { message: "Is Empty" };
    }

    if (bytes[0] == ENLINK_HEADER) {
        // This is a reply to a downlink command
        return decodeStdResponse(bytes);
    }
    return decodeTelemetry(bytes);
}

// --------------------------------------------------------------------------------------
// Chirpstack Version 3
// Decode decodes an array of bytes into an object.
//  - fPort contains the LoRaWAN fPort number
//  - bytes is an array of bytes, e.g. [225, 230, 255, 0]
//  - variables contains the device variables e.g. {"calibration": "3.5"} (both the key / value are of type string)
// The function must return an object, e.g. {"temperature": 22.5}
function Decode(fPort, bytes, variables) {
    return {
        data: enlinkDecode(bytes)
    };
}

// --------------------------------------------------------------------------------------
// Chirpstack Version 4
// Decode uplink function.
//
// Input is an object with the following fields:
// - bytes = Byte array containing the uplink payload, e.g. [255, 230, 255, 0]
// - fPort = Uplink fPort.
// - variables = Object containing the configured device variables.
//
// Output must be an object with the following fields:
// - data = Object representing the decoded payload.
function decodeUplink(input) {
    return {
        data: enlinkDecode(input.bytes)
    };
}
