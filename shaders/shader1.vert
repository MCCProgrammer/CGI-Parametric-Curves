#version 300 es

layout(location = 0) in float a_index;

uniform int u_family;
uniform float u_params[3];
uniform float u_t0;
uniform float u_t1;
uniform int u_numSamples;

uniform vec2 u_pan;
uniform float u_zoom;
uniform vec2 u_aspectScale;

out vec2 v_xy;

float PI = 3.141592653589793;

vec2 evalCurve(float t) {
    float a = u_params[0];
    float b = u_params[1];
    float c = u_params[2];

    if (u_family == 1) {
        float x = cos(a*t) + 0.5*cos(b*t) + (1.0/3.0)*sin(c*t);
        float y = sin(a*t) + 0.5*sin(b*t) + (1.0/3.0)*cos(c*t);
        return vec2(x,y);
    } else if (u_family == 2) {
        float x = 2.0*(cos(a*t) + pow(cos(b*t), 3.0));
        float y = 2.0*(sin(a*t) + pow(sin(b*t), 3.0));
        return vec2(x,y);
    } else if (u_family == 3) {
        float x = cos(a*t) * sin(sin(a*t));
        float y = sin(a*t) * cos(cos(b*t));
        return vec2(x,y);
    } else if (u_family == 4) {
        float x = cos(a*t) * cos(b*t);
        float y = sin(cos(a*t));
        return vec2(x,y);
    } else if (u_family == 5) {
        float common_factor = exp(cos(a*t)) - 2.0*cos(b*t);
        float x = sin(a*t) * common_factor;
        float y = cos(a*t) * common_factor;
        return vec2(x,y);
    } else {
        float x = (a - b)*cos(b*t) + cos(a*t - b*t);
        float y = (a - b)*sin(b*t) - sin(a*t - b*t);
        return vec2(x,y);
    }
}

void main() {
    float count = float(max(u_numSamples, 1));
    float k = clamp(a_index, 0.0, count-1.0);
    float t = mix(u_t0, u_t1, (count <= 1.0) ? 0.0 : (k/(count-1.0)));

    vec2 p = evalCurve(t);
    v_xy = p;

    p = u_zoom * p + u_pan;

    p *= u_aspectScale;

    gl_Position = vec4(p, 0.0, 1.0);
    gl_PointSize = 5.0;
}
