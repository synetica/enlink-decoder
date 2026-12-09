# Chirpstack Help - v3 and v4

General notes for enLink devices when set up for EU868.

## Chirpstack v3

### Service Profiles

- Minimum allowed data-rate = **0**
- Maximum allowed data-rate = **5**

## Chirpstack v3 and v4

### Device Profiles

- LoRaWAN MAC Version = **1.0.2**
- Regional Parameters revision = **B**
- Max EIRP (Chirpstack v3) = **14**

## Sample codec files
> We have included separate example codec files in the `archive` folder for each type of enLink model. This makes it easier when using the 'measurements' feature in Chirpstack v4. </br>
> This is not required by Chirpstack as the general codec works for all models. There will be no further development from v7.15/7.16 onwards.
> From firmware v7.20 the archived codecs do not decode the first uplink after power-up, nor the next data uplink after the downlink `A5 01 00`, which both start with the firmware version: they return an error and no values, where the general codec, `enLink - Chirpstack codec.js`, decodes the whole uplink.
If someone requires help in updating these files please contact us.
