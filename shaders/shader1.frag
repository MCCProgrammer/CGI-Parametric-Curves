#version 300 es

precision mediump float;

out vec4 frag_color;
in vec2 v_xy;

vec3 hsv2rgb(vec3 c) {
    vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
    vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
    return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

void main() {
    float hue = length(v_xy) * 0.5 + 0.5;
    float saturation = 0.8;
    float value = 0.9;
    
    vec3 hsv = vec3(fract(hue), saturation, value);
    vec3 rgb = hsv2rgb(hsv);
    
    frag_color = vec4(rgb, 1.0);
}