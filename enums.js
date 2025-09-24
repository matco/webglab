import {Matrix} from './tools/matrix.js';
import {ImageTexture, RawTexture} from './texture.js';
import {transform_color} from './helpers.js';
import {Tetrahedron} from './models/tetrahedron.js';
import {Sphere} from './models/sphere.js';
import {Cube, RectangularCuboid} from './models/cuboid.js';
import {LetterF} from './models/letter_f.js';

/**
 * Add a name property to each value of the enumeration
 * @param {!object} enumeration - An enumeration object
 */
function add_name(enumeration) {
	for(const [key, value] of Object.entries(enumeration)) {
		value.name = key;
	}
}

const MODELS = Object.freeze({
	TETRAHEDRON: {name: undefined, label: 'Pyramid', value: Tetrahedron},
	RECTANGULAR_CUBOID: {name: undefined, label: 'Cuboid', value: RectangularCuboid},
	CUBE: {name: undefined, label: 'Cube', value: Cube},
	F: {name: undefined, label: 'F', value: LetterF},
	SPHERE: {name: undefined, label: 'Sphere', value: Sphere}
});
add_name(MODELS);

const FILLING = Object.freeze({
	PLAIN: {name: undefined, label: 'Plain', value: 0, description: 'Paint all the faces with a plain color'},
	CUSTOM: {name: undefined, label: 'Custom', value: 1, description: 'Paint the faces with pre-defined colors'},
	TEXTURE: {name: undefined, label: 'Texture', value: 2, description: 'Draw a texture on every faces'}
});
add_name(FILLING);

const COLORS = Object.freeze({
	BLACK: {name: undefined, label: 'Black', value: [0, 0, 0, 1], choosable: false},
	WHITE: {name: undefined, label: 'White', value: [1, 1, 1, 1], choosable: true},
	RED: {name: undefined, label: 'Red', value: [1, 0, 0, 1], choosable: false},
	GREEN: {name: undefined, label: 'Green', value: [0, 1, 0, 1], choosable: false},
	BLUE: {name: undefined, label: 'Blue', value: [0, 0, 1, 1], choosable: false},
	YELLOW: {name: undefined, label: 'Yellow', value: [1, 1, 0, 1], choosable: true},
	AQUA: {name: undefined, label: 'Aqua', value: [0, 1, 1, 1], choosable: false},
	FUCHSIA: {name: undefined, label: 'Fuchsia', value: [1, 0, 1, 1], choosable: false},
	PINK: {name: undefined, label: 'Pink', value: [1, 0, 0.5, 1], choosable: true},
	PURPLE: {name: undefined, label: 'Purple', value: [0.5, 0, 1, 1], choosable: true}
});
add_name(COLORS);

const EFFECTS = Object.freeze({
	NONE: {name: undefined, label: 'None', value: 0, description: 'No effect'},
	FOG: {name: undefined, label: 'Fog', value: 1, description: 'Decrease the opacity along the z-axis to simulate a fog'}
});
add_name(EFFECTS);

//general type of primitive used for rendering
const PRIMITIVE_TYPES = Object.freeze({
	POINTS: {name: undefined, label: 'Points', description: 'Draw only the vertices'},
	LINES: {name: undefined, label: 'Lines', description: 'Draw only the lines'},
	SURFACES: {name: undefined, label: 'Surfaces', description: 'Draw the surfaces (and the lines in debug mode)'}
});
add_name(PRIMITIVE_TYPES);

//remember that WegGL is left-handed (Normalized Device Coordinates)
//the x-axis goes from left to right, the y-axis goes from bottom to top
//this means that with no rotation (when it is set to the identity matrix), the z-axis points to the back
//however, generally, transformation matrices are applied and will reverse the z-axis and make WebGL right-handed
//a possible workaround is to flip the scene on the z-axis
const ROTATIONS = Object.freeze({
	Z_BACK: {name: undefined, label: 'Z-Back', value: Matrix.Identity(3), description: 'Orient the z-axis to the back, which is the default orientation'}, //equals to Matrix.RotationAxis(0, new Vector([1, 0, 0]));
	Z_UP: {name: undefined, label: 'Z-Up', value: new Matrix([[1, 0, 0], [0, 0, 1], [0, 1, 0]]), description: 'Orient the z-axis to the top'},
	Z_RIGHT: {name: undefined, label: 'Z-Right', value: new Matrix([[0, 0, 1], [0, 1, 0], [1, 0, 0]]), description: 'Orient the z-axis to the right'}
});
add_name(ROTATIONS);

//the colors of the axes are conventional: x is red, y is green, z is blue
const AXES = Object.freeze({
	X_AXIS: {name: undefined, label: 'x-axis', coordinates: [1, 0, 0], color: COLORS.RED.value},
	Y_AXIS: {name: undefined, label: 'y-axis', coordinates: [0, 1, 0], color: COLORS.GREEN.value},
	Z_AXIS: {name: undefined, label: 'z-axis', coordinates: [0, 0, 1], color: COLORS.BLUE.value}
});
add_name(AXES);

const plain_texture = new Uint8Array([
	...transform_color(COLORS.RED.value),
	...transform_color(COLORS.GREEN.value),
	...transform_color(COLORS.GREEN.value),
	...transform_color(COLORS.RED.value)
]);

const TEXTURES = Object.freeze({
	PLAIN: {name: undefined, label: 'Plain', data: new RawTexture(plain_texture, 2, 2)},
	F_LETTER: {name: undefined, label: 'F', data: new ImageTexture('f.png')},
	SMILEY: {name: undefined, label: 'Smiley', data: new ImageTexture('smiley.png')},
	PAPER: {name: undefined, label: 'Paper', data: new ImageTexture('paper.jpg')}
});
add_name(TEXTURES);

export {MODELS, FILLING, COLORS, EFFECTS, PRIMITIVE_TYPES, ROTATIONS, AXES, TEXTURES};
