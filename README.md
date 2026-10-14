# 〰️ Parametric Curves — Computer Graphics and Interfaces, Project 1

<p>
  <img alt="WebGL" src="https://img.shields.io/badge/WebGL%202-1f2328?style=flat-square&logo=webgl&logoColor=white">
  <img alt="GLSL" src="https://img.shields.io/badge/GLSL-shaders-1f2328?style=flat-square">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-1f2328?style=flat-square&logo=javascript&logoColor=white">
  <img alt="Course" src="https://img.shields.io/badge/Course-Computer%20Graphics%20and%20Interfaces%20(CGI)-1f2328?style=flat-square">
  <img alt="Year" src="https://img.shields.io/badge/2025%2F26-3rd%20year%2C%201st%20semester-1f2328?style=flat-square">
</p>

**▶️ [Live demo](https://mccprogrammer.github.io/CGI-Parametric-Curves/)** — runs in the browser (desktop, keyboard needed).

Project 1 of *Computação Gráfica e Interfaces* (Computer Graphics and Interfaces), Computer Science degree at **NOVA School of Science and Technology (FCT NOVA)**.

<p align="center"><img src="docs/curves.png" width="760" alt="Four parametric curves drawn with WebGL"></p>

## About

A WebGL viewer for **2D parametric curves** — six families of curves, each defined by `x(t)` and `y(t)` and a few coefficients you can change live.

The interesting part is that **the curves are computed on the GPU**: the vertex buffer only holds sample indices (0 … N−1) and the **vertex shader** turns each index into a value of `t` and evaluates the curve, so 60 000 points are recomputed every frame at no cost to the CPU.

- 6 curve families, switchable with `1`–`6`
- Change each coefficient (arrow keys) and the range of `t` (`t` / `T`) live
- Draw as lines or points, animate, pan and zoom without distortion
- Dark and bright themes, with an on-screen info and help panel (`h`)


## Running it

WebGL apps load their shaders with `fetch`, so they need to be served over HTTP (opening `index.html` directly won't work):

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## What I learned

- The WebGL pipeline: buffers, attributes, uniforms and shader programs
- Moving computation to the GPU in GLSL
- Keeping the aspect ratio correct and mapping world to screen coordinates for pan and zoom

## Credits

- **Miguel Carmo** ([@MCCProgrammer](https://github.com/MCCProgrammer))
- **Tomás Ramos Alves** ([@Alvesss04](https://github.com/Alvesss04))

`libs/utils.js` (WebGL helpers) was provided by the CGI teaching staff; the rest was written by us.

---

<sub>The assignment statement is not included in this repository, as it belongs to the course's teaching staff. This is a student project shared for portfolio purposes.</sub>
