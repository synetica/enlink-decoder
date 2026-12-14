# Change Log

## 2026 December Updates (firmware 7.30)

- Firmware 7.30. Decoders: the Air and Air-X `G+` send each gas module's serial as System Information `00 1F <socket> <gas type> <5 serial bytes>`, decoded as the gas name plus `_serial` (e.g. `CO_serial: "0000200637"`, beside `CO_ppb`); the Node-RED codec, with `show_array`, also gives `gas_serials` as `[gas type, gas name, serial]`. Older decoders misread an uplink carrying `00 1F`, so update the decoder before the firmware. The System Information case now reads one record at a time by its ID. README: the `0x1F` record, and `0x1E` is named Plug-In Gas Serial.
- Firmware 7.30, Air and Air-X with a pump: decoders name the replies to the downlinks `0x5E` and `0x5F` `Set Pump Speed` and `Set Pump Ramp`; README: the two downlinks.

## 2026 December Updates

- 9 Dec. Updated firmware up to 7.29.
- 9 Dec. Decoders: added the Piera fault codes `FE 22 01` to `05` (IAQ Plus, IAQ ISO, IAQ Vape), decoded as `fault_0x22_01` to `fault_0x22_05`.
- 9 Dec. README: added the IAQ ISO, the RAQ options and the v7.27 and v7.29 changes.
- 16 Dec. ChirpStack archived codecs: updated to firmware 7.29 (they stopped at 7.14 to 7.16). They now decode the firmware version at the start of the first uplink after power-up (`fw_version`), where the whole uplink gave an error, name the downlink replies as the general codec does, and decode the items added since 7.14. Existing output names are unchanged, so ChirpStack v4 measurements keep working, and they still run on ChirpStack v3.
- 16 Dec. ChirpStack archived codecs: fixed the IAQ/OAQ downlink replies (every reply gave an exception) and Pulse counts of 2^31 or more (shown as negative).

## 2026 November Updates

- 3 Nov. Decoders: a reply to a command the decoder does not know keeps its `ACK` or `NACK`, for firmware newer than the decoder.
- 3 Nov. TTN v3 decoder: decodes the replies to downlink commands, as the other decoders do.
- 4 Nov. Modbus decoding: Fixed the NACK message when the item is out of range (1-32); also in the archived ChirpStack Modbus codec.
- 4 Nov. README: corrected downlink examples and values: leak hysteresis, IAQ Plus/Vape message include, KPI `0x15`/`0x16`, and ZoneView `0x44`/`0x45` (the wrong way round).
- 4 Nov. Decoders: the firmware version reply now shows its minor number as two digits, `7.05`, where it previously showed `7.5`.
- 4 Nov. Decoders: a change-of-state value (`0x15`) cut short at the end of an uplink gives an `error` and keeps the values before it, where the decoder threw an exception or read the missing bytes as zero.
- 6 Nov. README: the gas downlinks `0x2F` and `0x30` take `1` to `10` from firmware v7.27 (they took `1` to `60`).
- 12 Nov. Decoders: a single-byte uplink (the Join Check zero byte, also sent from firmware v7.27 when there is nothing to report) is answered quietly by every decoder.
- 13 Nov. ThingPark decoders: the firmware version uplink (from v7.20) decodes (`fw_version`); the replies `A5 06 00` and `A5 15 00` read `Device Firmware Version` and `Unknown command`, not `Command parse failure: 0`.
- 23 Nov. README: from v7.27 a sensor whose latest read failed is left out of the uplink.
- 23 Nov. README: the release is v7.27 (there was no v7.26 release: it was for internal use only).

## 2026 October Updates

- 2 Oct. Updated firmware up to 7.25 - ZoneView: new Alert Status uplink (0x7D), sent in every uplink, giving the alert mode (None/Quiet/Warning/Locked) and the number of times it has been read. New e-paper display downlinks 0x4D Enable Alert Screen, 0x4E Show Alert Screen (Clear/Quiet/Warning/Locked) and 0x4F Enable/Disable User Buttons. Text index 0x05 is the Alert text.
- 2 Oct. Decoders updated to decode the Alert Status uplink (0x7D) and to name the new alert/button ACK commands (0x4D, 0x4E, 0x4F).
- 2 Oct. README: fixed the ZoneView 'Set text to default' (0xD1) examples. They showed `A5 04 D1 ..`, the message is `A5 02 D1 <index>`.
- 5 Oct. Decoders: fixed the reply to an unknown downlink command, NACK `A5 15 00`, being decoded as `Device Firmware Version: undefined.undefined`. It is now shown as `Unknown command`. The firmware version is only read from the 5 byte ACK reply, e.g. `A5 06 00 07 19` is v7.25.
- 14 Oct. README: added the enLink RAQ (Rugged Air Quality) product section. No decoder change.

## 2026 September Updates

- 2 Sep. Updated firmware up to 7.24 - Note upgrading to this will perform a factory reset due to an NVM re-map.
- 2 Sep. Added OTA downlink (0x5c) to swap CO2 radio packet value from filtered to unfiltered. This is available on Zone, ZonePlus, IAQ, OAQ, Zone2 and ZoneView.

## 2026 August Updates

- 11 Aug. Added generic and compact DataCake decoder.
- 11 Aug. Fixed a few typo/errors in README and a few in the decoders.

## 2026 April Updates

- 04 Apr. Re-written the online decoder. This now includes a Modbus Configuration helper for creating downlink messages for configuring and querying the [enlink Modbus Bridge](https://www.synetica.net/enlink-modbus/).
- 09 Apr. Changed web path and added link for Modbus Configurator.

## 2026 March Updates

- Updated firmware up to 7.23
  - FIX: ZoneView display would not always refresh as expected. 
- Updated firmware up to 7.22
  - NEW: Added plug-in Gas option `G` to ZonePlus device.
  - NEW: Add plug-in gas sensor serial as uplink in payload. Can be requested with a downlink where it is included in the next payload (not the ACK because it's not on every device).
  - FIX: Fixed minimum range for CO<sub>2</sub>. Some sensors use S16, others U16. So, some could read a negative value, but because value was sent as U16, was decoded to be >32768. Those with S16 are now limited so values < 0 are fixed to zero.
- Updated firmware up to 7.21
  - FIX: Fixed maximum range for plug-in gas sensor. Was limited to 32.8ppm even when range was 100ppm.

## 2026 January Updates

- Updated firmware up to 7.20
- Add Firmware Version as uplink in payload. Can be requested with a downlink where it is included in the ACK reply and next payload.
- Add Radon gas values and fault decoders

## 2025 December Updates

- Updated firmware up to 7.19
- Renamed MPS Sensor to the Flamable Gas Sensor for clarity.

## 2025 August Updates

- Updated firmware up to 7.16
- New MPS Sensor option added.
- Re-named the new 'Status' message to 'Fault' to avoid confusion with the Status device.

## 2025 June Updates

- Updated firmware up to 7.15
- New added human presence sensor to ZoneView model.
- Re-worded the Liquid Level type byte (0x16) to a more general 'Detection' boolean, now used by the occupancy sensor.

## 2025 May Updates

- Updated firmware up to 7.14
- Added new Ozone sensor driver with an OTA downlink
- Added new Sensor Status uplink (0xFE) for SPS30

## 2025 April Updates

- Updated firmware up to 7.10
- Bug Fix: Uplink ambient air temperature packet was malformed if the temperature was below 0.0°C or above 32.7°C
- Added new compensated temperature and humidity values for IAQ+ and IAQ-Vape

## 2025 February Updates

- Updated firmware up to 7.09
- Improved output from Sunrise CO2 sensor to smooth readings
- Added new Zone V2 model

## 2024 December Updates

- Updated firmware up to 7.07
- Added OTA downlink for EPA sensor

## 2024 November Updates

- Updated firmware up to 7.02
- Added OTA downlinks for KPI inclusion in radio messages
- Increased downlink messages to Zone View

## 2024 June Updates

- Updated firmware up to 6.14
- Increased number of supported gasses from 15 to 62

## 2024 March Updates

- Updated firmware up to 6.09
- Introduction of Region AU915
- Beta firmware release for the *NEW* Zone View product with 2.7" e-paper display

## 2024 January Updates

- Updated firmware to 6.01 then up to 6.03
- Enhanced USB driver to work with Linux and Apple computers
- Added new products to measure Gauge pressure and Liquid level with pressure sensors
- Added new indoor air quality sensor to IAQ product. This complies with the PBAQ.
- Added decoder for new Odour Gas sensor

## 2023 November Updates

- Updated firmware to 5.16 then 5.17
- Added new product - `STS-GP`. A Gauge Pressure sensor. Rated at 0 to 1000 kPa. Added decoder sections for new data values.
- Added new product - `STS-LL`. Liquid Level sensor. Rated at 0 to 5 metres. Added decoder sections for new data values.

## 2023 October Updates

- Updated firmware to 5.15
- Added some more models.

## 2023 August Updates

- Updated firmware to 5.14
- Added some more models.
- Removed colour formatting in README to allow copy-paste for downlink sample messages
- Added OTA settings for Status DP/AF device
- Added individual codecs for Chirpstack

## 2023 May Updates

- Updated firmware to 5.12
- Formatted README with colours for clearer identification of byte meanings
- Added downlink to adjust antenna gain (normally 2.0). A higher value uses less power. Setting a lower value (to the minimum of zero) will cause more power output on amplifier, stronger radio transmissions, and more battery consumption. A reboot is required after changing the value.
- Added downlinks other low power options; Full Packet Multiplier, set to WELL defaults, plus selecting what data values are sent in the radio packets for VOC and particulates

## 2023 March Updates

- Updated uplink decoder to handle both v3 and v4 of Chirpstack
- Added downlink reply decoder (i.e. an uplink) to Chirpstack decoder

## 2023 February Updates

- Updated firmware to 5.09
- Scaled ADC Resistance reading for ADC and leak sensor models (from 0-65kΩ to 0-6553.5kΩ)

## 2023 January Updates

- Updated firmware to 5.08
- Added OTA configuration for leak sensor
- Added OTA configuration for ATI values
- Added particulate detection counters for Smoke/Vape. IAQ with PV option

## 2022 November Updates

- Updated firmware to 5.07
- Added options for gas sensor (Option 'G') to improve noise reduction
- Added OTA configuration for new gas sensor options
- Added OTA configuration for Join Check interval and new 'type' options

## 2022 September Updates

- Updated firmware to 5.03
- Removed TVOC uplink decoders from examples as it's not implemented
- Added extra particulate uplink decoders for new PM sensor
- Added OTA downlink messages for particulate sensors to set runtime and cleaning values

## 2022 August Updates

- Updated firmware to 5.02
- Added new **Change-of-State** feature to Status Pulse model, where any change to an input will transmit immediately. This requires the ATI feature enabled. This adds new *Data Type Identifier* byte of value `0x15`
- Added a new Status Pulse model - STS-PX. This is new hardware with extra battery capacity (D-Cell) and option for external power.

## 2022 July Updates

- Updated readme to refer to **firmware code**. Firmware from version 5.x onwards uses new **firmware code** name e.g. `FW-ZN-LVCM`
- Simplify the tables of data for payload codes for the different models.
- Reformat Chirpstack script (white space)

## 2022 June Updates

- Added Status-VC payload table
- Added live decoder website

## 2022 April Updates

- Documentation updates in readme

## 2022 March Updates

- Added decimal numbers to **Type** that were already shown as hexadecimal
- Removed Type `0x15` 021 - Occupied Status from documentation. Was never implemented.

## 2022 February Updates

- Improve readme to include details on radio packets for each enLink model
- Added error message to decoder examples

## 2022 January Updates

- Add Chirpstack decoder
- Add supported LoRaWAN Specs
- Minor documentation updates

## 2021 December - Site Created

- Created github site from existing documentation
