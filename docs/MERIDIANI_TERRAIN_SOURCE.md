# Opportunity Mission Terrain Source

The mission scene uses the NASA/JPL-Caltech/University of Arizona HiRISE stereo DTM `DTEEC_001414_1780_001612_1780_U01` and its matching orthoimage `PSP_001414_1780_RED_A_01_ORTHO` for the Victoria Crater region of Meridiani Planum. The HiRISE team documents this DTM as covering terrain explored by Opportunity and used for planning the Victoria Crater traverse. This is a traverse-region educational reconstruction, not the Eagle Crater landing ellipse or a flight-certified terrain model.

The source DTM is sampled at 2-meter spacing into a 460 by 770 elevation grid over a 920 by 1540 meter crop. Heights are stored as center-relative 32-bit floats and sampled bilinearly for rover placement. The terrain mesh uses those samples directly, without synthetic height noise. The matching 0.25-meter-per-pixel ortho tile supplies the surface image. Its subdued color rendition comes from the HiRISE image processing and is not a ground-level true-color image.

NASA's Opportunity Pancam image [Layers of Cape Verde in Victoria Crater (PIA08809)](https://science.nasa.gov/photojournal/layers-of-cape-verde-in-victoria-crater/) is a separate ground-level reference from Duck Bay on sol 952. It is not registered to the DTM and is not used as a terrain texture or backdrop.

Source information: [HiRISE DTM product page](https://hirise.lpl.arizona.edu/dtm/dtm.php?ID=PSP_001414_1780), NASA/JPL-Caltech/University of Arizona. DTM and ortho products are credited to the HiRISE team.
