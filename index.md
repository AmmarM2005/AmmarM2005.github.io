# Ammar Maheshwarwala

> From Device Physics to GDSII.

I'm a final-year B.Tech Electronics & Communication Engineering student at Acropolis Institute of Technology & Research, Indore, graduating in June 2027. I work across the whole stack of a chip: simulating ferroelectric negative-capacitance transistors in Sentaurus TCAD, writing RTL for RISC-V cores, and pushing designs through RTL-to-GDSII flows in Cadence and OpenROAD.

I like building things from scratch until I understand them — a RISC-V processor that plays Snake over UART, an open-source chip-design toolkit, a device simulator in Julia. Right now I'm preparing for GATE 2027 (EC) and Master's programs in microelectronics.

- Location: Indore, India — Open to MS & research roles, Fall 2027
- Email: ammarm5002@gmail.com
- GitHub: https://github.com/TheAmmarM
- GitHub (practice): https://github.com/AmmarM2005

## Experience

### ABV-IIITM Gwalior — Research Intern · Negative-capacitance FETs
*May – Jul 2026*

Analysed ferroelectric NCFETs in Sentaurus TCAD under Dr. Gaurav Kaushal: derived a p-channel device from the n-channel design, tuned gate work function for a target off-current, built MFIS/MFMIS FinFET and nanowire variants and an NCFET biosensor, and simulated an inverter in Cadence Virtuoso from LUT device models.

- NCFET Internship Report: uploads/Internship Report NCFET.pdf
### Acropolis Institute (AITR) — Cadence EDA Internship · RTL to GDSII
*2026*

Took designs from 4-bit counters to a pipelined 8-bit ALU through Xcelium simulation, Genus synthesis, Modus DFT and Innovus place-and-route on the 45 nm gsclib045 library, with Prof. Minakshi Halder.

- Cadence Tools Internship Report: uploads/main.pdf
### IEEE Student Branch, AITR — Secretary, later Advisor
*2024 – 2026*

Organised technical workshops and VLSI / embedded-systems seminars.

## Education

- **Acropolis Institute of Technology & Research, Indore** — B.Tech, Electronics & Communication Engineering (2023 – 2027)

## Projects

### Silicon

- **RISC-V SoC with peripherals** (2026–27, In progress) — My major project: a RISC-V system-on-chip with UART, SPI, GPIO and a timer on an AXI interconnect, prototyped on FPGA. Current milestone: a multicycle RV32I core that plays Snake over UART.
  - Tools: Verilog, Vivado, AXI, Basys 3
- **RV32I single-cycle processor** (2026) — A complete single-cycle RV32I core in Verilog, verified by a self-checking 35-test testbench in Vivado, with a parallel build in Logisim-evolution.
  - Tools: Verilog, Vivado, Logisim
- **Cadence RTL-to-GDSII flow** (2026) — Full digital flow on gsclib045 (45 nm): Xcelium → Genus → Modus → Innovus Stylus, from counters and muxes to a pipelined 8-bit ALU.
  - Tools: Xcelium, Genus, Innovus, 45 nm
- **OpenROAD chip-design toolkit** (2026) — A zsh toolkit over OpenROAD-flow-scripts with short o* commands (orun, osum, oshow) and a guided ‘Chip Designing’ wizard; counters, muxes and an 8-bit adder on sky130hd.
  - Tools: OpenROAD, sky130, Tcl, zsh
- **PFD architectures in 180 nm CMOS** (2026) — Compared XOR-based, conventional DFF and digital-pulse-amplifier phase-frequency detectors for low-jitter PLLs.
  - Tools: Virtuoso, Spectre, 180 nm

### Devices

- **Ferroelectric FinFET & nanowire NCFETs** (2026) — Parameterised multi-fin FeFET structures (geometry, doping, mesh refinement, STI, LDD), MFIS → MFMIS nanowire conversion, ferroelectric-spacer C–V extraction and p-channel work-function sweeps.
  - Tools: Sentaurus SDE, SDevice, HZO
- **NC-FinFET biosensor** (2026) — Dielectric-modulated biosensor with a T-shaped nano-cavity in a tri-gate MFIS FinFET, plus a 3D raised-source/drain geometry reproduced from a published paper.
  - Tools: Sentaurus TCAD, Biosensing
- **NC-CFET at the 1.5 nm node** (2026, In progress) — Stacked complementary FET (n-FET under p-FET, common gate) with a 1.5–2.5 nm HZO layer, benchmarked against literature at Lg = 12 nm and EOT = 0.35 nm.
  - Tools: Sentaurus TCAD, CFET, HZO
- **Julia Device Lab** (2026, In progress) — Semiconductor modelling in Julia, starting with a 2D planar NMOS I–V explorer: I_D–V_G and I_D–V_D sweeps with potential and carrier-density maps.
  - Tools: Julia, Device physics

### ML

- **CMI wrist-sensor BFRB detection** (2025) — Detecting body-focused repetitive behaviours from wrist-worn sensor data for the Child Mind Institute Kaggle competition, with explainable-AI analysis of the features.
  - Tools: Python, PyTorch, LIME · Repo: https://github.com/TheAmmarM/Kaggle-Project-CMI_Sensor
- **Stacking ensemble for water quality** (2026) — Domain-driven stacking ensemble for 3-class water-quality classification over 4,300 samples. Presented at InCITe 2026, Amity University Noida.
  - Tools: Python, scikit-learn

### Tools

- **Open-source analog IC stack** (2026) — ngspice, Xschem, Magic, Netgen and the sky130A PDK set up on Ubuntu as a Virtuoso alternative, starting with a CMOS inverter.
  - Tools: Xschem, ngspice, Magic, sky130A
- **Open-source device-simulation stack** (2026) — Spack-managed Quantum ESPRESSO, ABINIT, CP2K, LAMMPS and Gmsh with DEVSIM, aimed at FinFET / GAA / NCFET work outside Sentaurus.
  - Tools: Spack, DEVSIM, Gmsh
- **GPU quantum-computing stack** (2026) — Qiskit, Cirq and PennyLane on micromamba + uv, with lightning.gpu on an RTX 4050 running about 3× faster than CPU simulation.
  - Tools: Qiskit, PennyLane, CUDA
- **Multi-account Git automation** (2026) — quickcommit: one-command commits across two GitHub accounts and seven repos on Windows, Ubuntu and Android (Termux), with SSH aliasing and per-repo whitelists.
  - Tools: Python, Bash, Git
- **NotebookLM PDF splitter** (2025) — Python CLI that splits large PDFs for NotebookLM, with OCR, several split modes, batch folders and a drag-and-drop Windows wrapper.
  - Tools: Python, PyMuPDF, Tesseract

## Research papers

- **Design and Evaluation of Phase Frequency Detectors for All-Digital PLL in 180nm Technology** — Ammar Maheshwarwala; Vansh Yadav; Hardik Deshpande; Pavan Kushwah; Alpana Deshmukh, 2026 IEEE International Conference for Convergence in Computing Technology (I3CTCON) (2026) [Co-author] — PDF: uploads/PFD_180nm.pdf — https://ieeexplore.ieee.org/document/11507774
- **Domain-Driven Stacking Ensemble for Water Quality Classification** — Ammar Maheshwarwala, Hardik Deshpande, Anagha Chougaonkar, Jyoti Pipariya, InCITe 2026 · Amity University, Noida (2026) [Presented]
- **Body-Focused Repetitive Behaviors Detection Through LightGBM Classifier** — Anagha Chougaonkar; Jyoti Pipariya; Mukesh Kumar Mishra; Hardik Deshpande; Ammar Maheshwarwala, 2025 IEEE International Conference on Intelligent Signal Processing and Effective Communication Technologies (INSPECT) (2025) [Published] — PDF: uploads/Final_Research_Paper_BFRB.pdf — https://ieeexplore.ieee.org/document/11350328

## Articles & blog

- 2026-12-12 — **How this site is built** — A zero-build portfolio: one data file, a canvas for the artwork, and a one-command way to publish.

## Current setup

My dual-boot workstation and lab tools for device simulation, digital design and scientific computing.

- OS: Ubuntu 22.04 LTS · Windows
- Host: MSI Cyborg 15 AI A1VEK
- CPU: Intel Core Ultra 5 125H
- GPU: RTX 4050 Laptop · 6 GB
- Memory: 16 GB
- Disk: 1 TB NVMe
- Shell: zsh · tmux
- DE: GNOME 42 · Wayland
- FPGA: Digilent Basys 3 · Artix-7

- **Ubuntu · open-source EDA:** OpenROAD-flow-scripts, Xschem · ngspice · Magic, Icarus Verilog · GTKWave, Julia · Python, Qiskit · PennyLane
- **Lab servers · commercial EDA:** Synopsys Sentaurus TCAD, Cadence Xcelium · Genus · Modus, Cadence Innovus · Virtuoso
- **Windows · FPGA & dev:** Xilinx Vivado, VS Code · MSYS2, CLion · PyCharm, Ollama (local LLMs)
- **Knowledge stack:** Obsidian, Zotero, Anki, Notion

Focus: #1 RTL-to-GDSII & RISC-V · #2 Ferroelectric devices · #3 GATE 2027 (EC)
