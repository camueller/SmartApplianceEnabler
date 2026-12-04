# Raspberry Pi
The *Smart Appliance Enabler* requires a **[Raspberry Pi](https://de.wikipedia.org/wiki/Raspberry_Pi) 2 Model B (or newer)** as hardware. This extremely inexpensive miniature computer (approx. 40 euros) is perfect for controlling and measuring, as it already contains [digital input/output interfaces](https://de.wikipedia.org/wiki/Raspberry_Pi#GPIO) for switching and for measuring the power consumption. In principle, you can also run the *Smart Appliance Enabler* on a Raspberry Pi Zero, but this platform is not officially supported and you should not expect any support if you have problems.

Various controls and/or electricity meters can be connected to the GPIO pins of the Raspberry, i.e. a single Raspberry Pi can manage a large number of devices. However, the **current** at the 5V pin must not exceed the value of 300 mA (model B) or 500mA (model A) and at the 3.3V pin the value of 50mA ([Source](http:/ /elinux.org/RPi_Low-level_peripherals#General_Purpose_Input.2FOutput_.28GPIO.29))!

To access the GPIO pins, the *Smart Appliance Enabler* internally uses the [Pi4J](https://www.pi4j.com) Java library.

For the numbering of the connections, the pin number on the Raspberry Pi is not used, but the [GPIO number of the Broadcom processor](https://raspberrypi.stackexchange.com/questions/12966/what-is-the-difference-between-board-and-bcm-for-gpio-pin-numbering).

Consequently, this number must be entered as *GPIO port* in the *Smart Appliance Enabler*.

![Raspberry Pi Pinout](../pics/raspberry-pi-15b.jpg)

The current configuration of the GPIO pins can be viewed with the command `pinctrl`:

```shell
$ pinctrl
 0: ip    pu | hi // ID_SDA/GPIO0 = input
 1: ip    pu | hi // ID_SCL/GPIO1 = input
 2: ip    pu | hi // GPIO2 = input
 3: ip    pu | hi // GPIO3 = input
 4: ip    pu | hi // GPIO4 = input
 5: ip    pu | hi // GPIO5 = input
 6: ip    pu | hi // GPIO6 = input
 7: ip    pu | hi // GPIO7 = input
 8: ip    pu | hi // GPIO8 = input
 9: ip    pd | lo // GPIO9 = input
10: ip    pd | lo // GPIO10 = input
11: ip    pd | lo // GPIO11 = input
12: ip    pd | lo // GPIO12 = input
13: ip    pd | lo // GPIO13 = input
14: ip    pn | lo // GPIO14 = input
15: ip    pu | hi // GPIO15 = input
16: ip    pd | lo // GPIO16 = input
17: ip    pd | lo // GPIO17 = input
18: ip    pd | lo // GPIO18 = input
19: ip    pd | lo // GPIO19 = input
20: ip    pd | lo // GPIO20 = input
21: op -- pn | hi // GPIO21 = output
22: ip    pu | hi // GPIO22 = input
[...]
```
For each GPIO pin you can see whether it is configured as input (`ip`, e.g. for switches) or output (`op`, e.g. for S0 meters). You can also see the resistor configuration (`pd` for pull-down and `pu` for pull-up) and the current state (`hi` for "high", i.e. 3.3V, and `lo` for "low", i.e. 0V).

## Switch off / reboot
Like any computer with a writeable storage medium, the Raspberry Pi should not be simply unplugged from the power source to turn it off or restart it. This can damage the file system or the SD card.

Shutting down followed by powering off is done with the command:
```console
sudo shutdown now
```

Reboot is done with the command:
```console
sudo shutdown -r now
```

*Webmin*: If you select `System` in the side menu and click on the sub-item `Bootup and Shutdown`, you will find buttons for `Reboot System` and `Shutdown System` at the bottom of the page.
