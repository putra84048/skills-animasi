import { useMemo } from "react";
import * as THREE from "three";
import { usePainted } from "../Toon";
import type { HorizonPaint } from "./kit";
import { LightState, MOON_COLOR } from "./light";
import { paintClouds } from "./outdoorPaint";
import type { Painter, V3 } from "./set";

/**
 * The sky of an exterior: a gradient that ends at the rig's haze colour on the horizon, so
 * far things melt into it, a glow and a disc at the real sun direction, painted clouds that
 * drift slowly from the frame number, and the painted edge of the world (horizonRing):
 * ridge silhouettes darker than the sky, haze pooling at their feet, a sparse treeline.
 *
 * Stars and the moon disc are not drawn here: they must stay sharp, so RichPost draws them
 * after the depth of field. This pass writes, in alpha, how much open sky each pixel shows
 * (no cloud, no ridge), and RichPost lets stars and the moon through only there.
 * Everything is a function of the rig and the frame.
 */

const VERT = /* glsl */ `
varying vec3 vDir;
void main() {
	vDir = position;
	vec4 clip = projectionMatrix * vec4( mat3( viewMatrix ) * position, 1.0 );
	gl_Position = clip.xyww;
}
`;

const FRAG = /* glsl */ `
varying vec3 vDir;
uniform sampler2D tClouds;
uniform vec3 uSun;
uniform vec3 uZenith;
uniform vec3 uMid;
uniform vec3 uHorizon;
uniform vec3 uSunCol;
uniform vec3 uCloud;
uniform vec3 uCloudShade;
// x sun glow, y cloud amount, z unused, w cloud drift.
uniform vec4 uP;
// x moon amount, y moon radius.
uniform vec2 uM;
uniform vec3 uMoonCol;
// Ridges: x height scale, y treeline, z layers (2 or 3), w on.
uniform vec4 uR;
uniform float uSeed;
uniform vec3 uHill0;
uniform vec3 uHill1;
uniform vec3 uHill2;
uniform vec3 uTree;

const float PI = 3.14159265;

float h1( float n ) {
	return fract( sin( n * 127.1 + 311.7 ) * 43758.5453 );
}
// Value noise round the horizon: n cells per turn, so it closes on itself.
float pn( float t, float n, float s ) {
	float x = t * n;
	float i = floor( x );
	float f = fract( x );
	f = f * f * ( 3.0 - 2.0 * f );
	return mix( h1( mod( i, n ) + s ), h1( mod( i + 1.0, n ) + s ), f );
}
// One ridge's crest, in radians above the horizon: broad masses, a few sharper peaks, a rough edge.
float ridgeTop( float t, float s, float base, float amp, float rough ) {
	float a = 0.5 * pn( t, 5.0, s ) + 0.32 * ( 1.0 - abs( 2.0 * pn( t, 13.0, s + 1.7 ) - 1.0 ) ) + 0.18 * pn( t, 37.0, s + 3.1 );
	float fine = ( pn( t, 260.0, s + 5.3 ) - 0.5 ) * 0.45 + ( pn( t, 900.0, s + 7.9 ) - 0.5 ) * 0.35 + ( pn( t, 2600.0, s + 9.1 ) - 0.5 ) * 0.2;
	return ( base + amp * a ) * uR.x + 0.0055 * rough * fine;
}
// Trees on a crest: clumps of round crowns, returned as height above the crest. Below 0: none.
float treeTop( float t, float s ) {
	const float N = 1100.0;
	float x = t * N;
	float c = floor( x );
	float clump = smoothstep( 0.5, 0.78, pn( t, 41.0, s + 11.3 ) * 0.7 + pn( t, 9.0, s + 2.9 ) * 0.3 + uR.y * 0.25 );
	float top = -1.0;
	for ( int k = -1; k <= 1; k ++ ) {
		float ci = c + float( k );
		float cm = mod( ci, N );
		if ( h1( cm * 1.31 + s ) > uR.y * 1.6 * clump ) continue;
		float cx = ci + 0.5 + ( h1( cm * 2.7 + s ) - 0.5 ) * 0.6;
		float w = 0.55 + 0.6 * h1( cm * 3.9 + s );
		float dx = ( x - cx ) / w;
		if ( abs( dx ) >= 1.0 ) continue;
		float hgt = ( 0.004 + 0.0065 * h1( cm * 5.3 + s ) ) * ( 0.85 + 0.15 * pn( t, 5200.0, s + cm ) );
		top = max( top, hgt * pow( 1.0 - dx * dx, 0.55 ) );
	}
	return top;
}
vec3 hueOf( vec3 a ) {
	float l = dot( a, vec3( 0.2126, 0.7152, 0.0722 ) );
	return clamp( a / max( l, 0.02 ), 0.0, 2.0 );
}

void main() {
	vec3 d = normalize( vDir );
	float up = max( d.y, 0.0 );
	float elev = asin( clamp( up, 0.0, 1.0 ) );
	// Horizon to the middle of the sky in the first 13 degrees, then up to the zenith.
	vec3 col = mix( uHorizon, uMid, smoothstep( 0.0, 0.23, elev ) );
	col = mix( col, uZenith, smoothstep( 0.14, 0.85, elev ) );

	float cosSun = dot( d, uSun );
	float toSun = max( cosSun, 0.0 );
	col += uSunCol * uP.x * ( pow( toSun, 5.0 ) * 0.1 + pow( toSun, 40.0 ) * 0.35 );
	// The moon's halo: a soft core and a wide faint ring of light in the air.
	float ang2 = max( 2.0 * ( 1.0 - cosSun ), 0.0 );
	float halo = uM.x * ( 0.05 * exp( - ang2 / ( 2.0 * pow( uM.y * 3.2, 2.0 ) ) ) + 0.012 * exp( - ang2 / ( 2.0 * 0.13 * 0.13 ) ) );
	col += uMoonCol * halo;
	vec3 base = col;
	// The disc, a little soft. Over the bloom threshold, so it glows by itself. A painted moon replaces it.
	col += uSunCol * ( 2.0 + 10.0 * uP.x ) * smoothstep( 0.99925, 0.9997, toSun ) * ( 1.0 - clamp( uM.x, 0.0, 1.0 ) );

	float open = 1.0;
	if ( uP.y > 0.001 && d.y > 0.0 ) {
		vec2 uv = vec2( atan( d.x, d.z ) / PI + uP.w, elev / 1.0 );
		vec4 c = texture2D( tClouds, uv );
		// The cloud's own white and grey picks between the two colours of the rig.
		vec3 cloud = mix( uCloudShade, uCloud, c.r );
		// A glow at the sun's side, so a low sun rims the clouds near it.
		cloud += uSunCol * uP.x * pow( toSun, 6.0 ) * 0.6 * ( 1.0 - c.r * 0.4 );
		float cover = c.a * uP.y * ( 1.0 - smoothstep( 0.82, 1.05, uv.y ) );
		col = mix( col, cloud, cover );
		open *= 1.0 - clamp( cover * 1.6, 0.0, 1.0 );
	}

	if ( uR.w > 0.5 ) {
		float se = asin( clamp( d.y, -1.0, 1.0 ) );
		float t = atan( d.x, d.z ) / ( 2.0 * PI ) + 0.5;
		float aa = max( fwidth( se ), 0.00002 ) * 0.8;
		// Facing a low sun the ridges are backlit: dark shapes even in daylight.
		vec2 hz = normalize( d.xz + vec2( 0.00001 ) );
		vec2 sz = normalize( uSun.xz + vec2( 0.00001 ) );
		float backlit = smoothstep( 0.3, 1.0, dot( hz, sz ) ) * ( 1.0 - smoothstep( 0.2, 0.6, uSun.y ) ) * clamp( uP.x * 1.5, 0.0, 1.0 );
		float dayness = smoothstep( 0.08, 0.45, dot( uHorizon, vec3( 0.2126, 0.7152, 0.0722 ) ) ) * ( 1.0 - 0.85 * backlit );
		bool three = uR.z > 2.5;
		for ( int i = 0; i < 3; i ++ ) {
			if ( i == 1 && ! three ) continue;
			float s = uSeed * 17.31 + float( i ) * 7.77;
			float near = i == 2 ? 1.0 : 0.0;
			float top = i == 0 ? ridgeTop( t, s, 0.12, 0.16, 0.55 ) : i == 1 ? ridgeTop( t, s, 0.07, 0.12, 0.8 ) : ridgeTop( t, s, 0.03, 0.07, 1.0 );
			float k = mix( i == 0 ? 0.6 : i == 1 ? 0.44 : 0.3, i == 0 ? 0.78 : i == 1 ? 0.64 : 0.5, dayness ) * ( 1.0 - 0.45 * backlit );
			vec3 hue = i == 0 ? uHill0 : i == 1 ? uHill1 : uHill2;
			vec3 sil = base * k * mix( vec3( 1.0 ), hueOf( hue ), i == 0 ? 0.25 : i == 1 ? 0.4 : 0.55 );
			// Haze pools at the foot of each ridge, so the crest in front reads against it.
			float foot = i == 0 ? 0.36 : i == 1 ? 0.3 : 0.22;
			float fog = foot * smoothstep( 0.0, 0.07 * uR.x + 0.006, top - se );
			vec3 layer = mix( sil, base, fog );
			float m = 1.0 - smoothstep( top - aa, top + aa, se );
			if ( near > 0.5 && uR.y > 0.001 ) {
				float tt = treeTop( t, s + 3.3 );
				if ( tt > 0.0 ) {
					float mt = 1.0 - smoothstep( top + tt - aa, top + tt + aa, se );
					vec3 treeCol = base * k * 0.9 * mix( vec3( 1.0 ), hueOf( uTree ), 0.55 );
					layer = mix( layer, treeCol, mt * ( 1.0 - m ) );
					m = max( m, mt );
				}
			}
			col = mix( col, layer, m );
			open *= 1.0 - m;
		}
	}
	gl_FragColor = vec4( col, open );
}
`;

export type OutdoorSkyProps = {
  readonly light: LightState;
  /** Toward the sun or the moon. */
  readonly sun: V3;
  readonly frame: number;
  readonly painter?: Painter;
  /** The painted horizon, from horizonRing. Undefined: none. */
  readonly horizon?: HorizonPaint;
};

export const OutdoorSky: React.FC<OutdoorSkyProps> = ({ light, sun, frame, painter, horizon }) => {
  const clouds = usePainted(2048, 512, painter ?? paintClouds);
  const parts = useMemo(() => {
    clouds.wrapS = THREE.RepeatWrapping;
    clouds.minFilter = THREE.LinearFilter;
    clouds.generateMipmaps = false;
    clouds.needsUpdate = true;
    const material = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      side: THREE.BackSide,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        tClouds: { value: clouds },
        uSun: { value: new THREE.Vector3() },
        uZenith: { value: new THREE.Color() },
        uMid: { value: new THREE.Color() },
        uHorizon: { value: new THREE.Color() },
        uSunCol: { value: new THREE.Color() },
        uCloud: { value: new THREE.Color() },
        uCloudShade: { value: new THREE.Color() },
        uP: { value: new THREE.Vector4() },
        uM: { value: new THREE.Vector2() },
        uMoonCol: { value: new THREE.Color() },
        uR: { value: new THREE.Vector4() },
        uSeed: { value: 0 },
        uHill0: { value: new THREE.Color() },
        uHill1: { value: new THREE.Color() },
        uHill2: { value: new THREE.Color() },
        uTree: { value: new THREE.Color() },
      },
    });
    return { material, geometry: new THREE.SphereGeometry(1, 32, 24) };
  }, [clouds]);

  const u = parts.material.uniforms;
  u.uSun.value.set(sun[0], sun[1], sun[2]);
  u.uZenith.value.set(light.skyZenith);
  u.uMid.value.set(light.skyMid);
  u.uHorizon.value.set(light.hazeColor);
  u.uSunCol.value.set(light.skyColor);
  u.uCloud.value.set(light.cloudColor);
  u.uCloudShade.value.set(light.cloudShade);
  // About 16 px of drift across a five second shot.
  u.uP.value.set(light.sunGlow, light.cloud, 0, frame * 0.000018);
  u.uM.value.set(light.moon ?? 0, light.moonSize ?? 0.012);
  u.uMoonCol.value.set(light.moonColor ?? MOON_COLOR);
  if (horizon) {
    const h = horizon.hills;
    u.uR.value.set(horizon.height, horizon.treeline, horizon.layers, 1);
    u.uSeed.value = horizon.seed;
    u.uHill0.value.set(h[0]);
    u.uHill1.value.set(h[1 % h.length]);
    u.uHill2.value.set(h[2 % h.length]);
    u.uTree.value.set(horizon.trees[0]);
  } else {
    u.uR.value.set(1, 0, 3, 0);
  }

  return <mesh geometry={parts.geometry} material={parts.material} renderOrder={-1000} frustumCulled={false} />;
};
