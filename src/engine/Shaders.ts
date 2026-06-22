export const voxelVertexShader = `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldPosition;

    void main() {
        vUv = uv;
        vNormal = normal;
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
    }
`;

export const voxelFragmentShader = `
    uniform vec3 uSunDirection;
    uniform float uTime;
    uniform sampler2D uTexture;

    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vWorldPosition;

    void main() {
        vec4 texColor = texture2D(uTexture, vUv);

        float dotNL = max(dot(vNormal, normalize(uSunDirection)), 0.0);
        vec3 ambient = vec3(0.4, 0.5, 0.6); // Sky ambient
        vec3 sunColor = vec3(1.0, 0.9, 0.8);

        // Grid effect
        vec3 grid = vec3(smoothstep(0.01, 0.02, fract(vWorldPosition.x)) *
                         smoothstep(0.01, 0.02, fract(vWorldPosition.y)) *
                         smoothstep(0.01, 0.02, fract(vWorldPosition.z)));

        vec3 light = mix(vec3(0.5), vec3(1.0), dotNL) * sunColor + ambient * 0.2;
        vec3 color = texColor.rgb * light * (0.95 + 0.05 * grid);

        gl_FragColor = vec4(color, texColor.a);
    }
`;
