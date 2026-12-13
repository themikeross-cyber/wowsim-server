# Self-taught element

The curriculum covers a Node API, RAG, and a hosted database. It does not cover compiling a C++ combat simulator or shipping a second sim CLI next to it.

I compiled SimulationCraft (`simc`) from the `midnight` branch inside a Debian Bookworm Docker stage (`make -C simc/engine release`) and copied the binary into the Node 20 image that Render runs. In the same image I installed `wowsims/forever`'s `wowsimcli` from a pinned GitHub release with a SHA-256 check. `POST /api/sim` then runs a real Midnight or Forever fight on the API host and returns live DPS instead of a static table lookup.

That Docker path, the libc match between the build stage and the Node image, and the Render memory limit on `-j2` were outside the course materials. They are what make WoWsim99 a simulator rather than a search box over sim guides.
