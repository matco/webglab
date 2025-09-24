import {MODELS, FILLING, COLORS, PRIMITIVE_TYPES, ROTATIONS, AXES, EFFECTS, TEXTURES} from './enums.js';
import {degrees_to_radians, radians_to_degrees} from './helpers.js';
import {Scene} from './scene.js';
import {Construction} from './construction.js';
import {Texture} from './texture.js';
import {Matrix} from './tools/matrix.js';
import {Vector} from './tools/vector.js';

const STATE_STORAGE_KEY = 'state';

/**
 * Store the current state of the construction
 * @typedef {!object} StateConstruction
 * @property {!string} model - Store the model name of the construction
 * @property {[!number, !number, !number]} coordinates - Store the position coordinates of the construction
 * @property {[!number, !number, !number]} angles - Store the rotation angles of the construction
 * @property {!string} filling - Store the filling of the construction
 * @property {!string} color - Store the color name of the construction
 * @property {!string} texture - Store the texture name of the construction
 * @property {!number} dimension - Store the dimension of the construction
 */

/**
 * Store the current state of the rendering
 * @typedef {!object} StateRendering
 * @property {!string} primitive - Store the name of the chosen primitive
 * @property {!string} effect - Store the name of the chosen effect
 */

/**
 * Store the current state of the camera
 * @typedef {!object} StateCamera
 * @property {!number[][]} rotation - Store the rotation matrix of the construction
 * @property {!boolean} animation - Flag is animation is enabled
 * @property {!boolean} perspective - Flag is perspective is enabled
 * @property {!fov} fov - Store the field of view angle used for the perspective
 * @property {!number} offset - Store the offset used for the perspective
 * @property {!number} near - Store the z-near used for the perspective
 * @property {!number} far - Store the z-far used for the construction
 */

/**
 * Store the current state of the application
 * @typedef {!object} State
 * @property {!StateConstruction} construction - Store the state of the construction
 * @property {!StateRendering} rendering - Store the state of the rendering options
 * @property {!StateCamera} camera - Store the state of the camera
 * @property {!boolean} debug - Flag is debug mode is enabled
 */

/**@type {State}
 * Inherit from the default used for the scene
 * As this state must be serializable, transform enums into their corresponding values
 * Add configuration flags that are not part of the scene
 */
const DEFAULT_STATE = {
	debug: Scene.DEFAULT_STATE.debug,
	construction: {
		model: MODELS.CUBE.name,
		coordinates: [0, 0, 0],
		angles: [0, 0, 0],
		filling: FILLING.TEXTURE.name,
		color: COLORS.WHITE.name,
		texture: TEXTURES.F_LETTER.name,
		dimension: 0.8
	},
	rendering: {
		primitive: Scene.DEFAULT_STATE.rendering.primitive.name,
		effect: Scene.DEFAULT_STATE.rendering.effect.name
	},
	camera: {
		...Scene.DEFAULT_STATE.camera,
		rotation: Scene.DEFAULT_STATE.camera.rotation.elements,
		animation: true
	}
};
let animation_interval;

/**
 * Load all the textures
 * @returns {Promise<Record<string, Texture>>} A promise that resolves with an object containing all the textures
 */
function load_textures() {
	const entries = [];
	for(const [id, texture] of Object.entries(TEXTURES)) {
		entries.push(texture.data.init().then(t => [id, t]));
	}
	return Promise.all(Object.values(entries)).then(r => Object.fromEntries(r));
}

/**
 * Range inputs listener, used to updated their associated outputs
 * @this {HTMLInputElement}
 */
function update_output() {
	this.parentElement.querySelector('output').value = this.value;
}

export const Configuration = {
	/**
	 * Initialize configuration management
	 * @param {WebGL2RenderingContext} gl - The WebGL rendering context
	 * @param {Scene} scene - The current scene
	 */
	Init: async function(gl, scene) {
		const form = /**@type {HTMLFormElement}*/(document.getElementById('configuration'));

		const textures = await load_textures();

		//check that textures sizes are below the maximum
		//see here to understand what it means https://stackoverflow.com/questions/34946523/is-webgls-max-texture-size-the-max-area-diameter-or-bytes
		const max_texture_size = gl.getParameter(gl.MAX_TEXTURE_SIZE);
		const invalid_textures = Object.entries(textures).filter(e => !e[1].isSmallerThan(max_texture_size)).map(e => e[0]);
		if(invalid_textures.length > 0) {
			const error_dialog = /**@type {HTMLDialogElement}*/(document.getElementById('error'));
			const texture_details = invalid_textures.map(t => `${TEXTURES[t].label} (${textures[t].getLargestSide()})`);
			error_dialog.textContent = `Some textures are too big (maximum size is ${max_texture_size}): ${texture_details.join(',')}`;
			error_dialog.showModal();
			return;
		}

		//model

		/**
		 * Model updater
		 */
		function update_model() {
			//dimension
			const dimension = parseFloat(form['dimension'].value);
			//some models required more than one dimension
			const dimension_2 = dimension / 2;
			const dimension_3 = dimension / 4;
			//model
			const model = new MODELS[form['model'].value].value(dimension, dimension_2, dimension_3);
			scene.getConstructions()[0].setModel(model);
		}
		const model_group = /**@type{HTMLDivElement}*/(document.getElementById('models'));
		Object.entries(MODELS).forEach(([id, model], index) => {
			const label = document.createElement('label');
			label.textContent = model.label;
			const input = document.createElement('input');
			input.name = 'model';
			input.type = 'radio';
			input.value = id;
			input.checked = index === 0;
			input.addEventListener('input', update_model);
			label.appendChild(input);
			model_group.appendChild(label);
		});

		//color

		/**
		 * Color updater
		 */
		function update_color() {
			const color = COLORS[form['color'].value];
			scene.getConstructions()[0].setColor(color.value);
		}
		const color_group = /**@type{HTMLDivElement}*/(document.getElementById('colors'));
		Object.entries(COLORS).filter(([, c]) => c.choosable).forEach(([id, color], index) => {
			const label = document.createElement('label');
			label.textContent = color.label;
			const input = document.createElement('input');
			input.name = 'color';
			input.type = 'radio';
			input.value = id;
			input.checked = index === 0;
			input.addEventListener('input', update_color);
			label.appendChild(input);
			color_group.appendChild(label);
		});

		form['dimension'].addEventListener('input', update_model);

		//texture

		/**
		 * Texture updater
		 */
		function update_texture() {
			const texture = textures[form['texture'].value];
			scene.getConstructions()[0].setTexture(texture);
		}
		const texture_group = /**@type{HTMLDivElement}*/(document.getElementById('textures'));
		Object.entries(TEXTURES).forEach(([id, texture], index) => {
			const label = document.createElement('label');
			label.textContent = texture.label;
			const input = document.createElement('input');
			input.name = 'texture';
			input.type = 'radio';
			input.value = id;
			input.checked = index === 0;
			input.addEventListener('input', update_texture);
			label.appendChild(input);
			texture_group.appendChild(label);
		});

		//filling

		/**
		 * Filling updater
		 */
		function update_filling() {
			const filling = form['filling'].value;
			Array.prototype.forEach.call(color_group.querySelectorAll('input'), i => i.disabled = filling !== 'PLAIN');
			Array.prototype.forEach.call(texture_group.querySelectorAll('input'), i => i.disabled = filling !== 'TEXTURE');
			Array.prototype.forEach.call(color_group.querySelectorAll('input'), i => i.checked = false);
			Array.prototype.forEach.call(texture_group.querySelectorAll('input'), i => i.checked = false);
			switch(filling) {
				case 'PLAIN':
					color_group.querySelector('input').checked = true;
					update_color();
					break;
				case 'TEXTURE':
					texture_group.querySelector('input').checked = true;
					update_texture();
					break;
			}
			scene.getConstructions()[0].setFilling(FILLING[filling].value);
		}
		const filling_group = document.getElementById('filling');
		Object.entries(FILLING).forEach(([id, filling], index) => {
			const label = document.createElement('label');
			label.textContent = filling.label;
			label.title = filling.description;
			const input = document.createElement('input');
			input.name = 'filling';
			input.type = 'radio';
			input.value = id;
			input.checked = index === 0;
			input.addEventListener('input', update_filling);
			label.appendChild(input);
			filling_group.appendChild(label);
		});

		//primitive

		/**
		 * Primitive radio change listener
		 */
		function update_primitive() {
			scene.primitive = PRIMITIVE_TYPES[form['primitive'].value];
		}
		const primitive_group = document.getElementById('primitives');
		Object.entries(PRIMITIVE_TYPES).forEach(([id, type], index) => {
			const label = document.createElement('label');
			label.textContent = type.label;
			label.title = type.description;
			const input = document.createElement('input');
			input.name = 'primitive';
			input.type = 'radio';
			input.value = id;
			input.checked = index === 0;
			input.addEventListener('input', update_primitive);
			label.appendChild(input);
			primitive_group.appendChild(label);
		});

		//effects

		/**
		 * Effect updated
		 */
		function update_effect() {
			scene.effect = EFFECTS[form['effect'].value];
		}
		const effects_group = document.getElementById('effects');
		Object.entries(EFFECTS).forEach(([id, effect], index) => {
			const label = document.createElement('label');
			label.textContent = effect.label;
			label.title = effect.description;
			const input = document.createElement('input');
			input.name = 'effect';
			input.type = 'radio';
			input.value = id;
			input.checked = index === 0;
			input.addEventListener('input', update_effect);
			label.appendChild(input);
			effects_group.appendChild(label);
		});

		//perspective

		/**
		 * Perspective updater
		 */
		function update_perspective() {
			const perspective = form['perspective'].checked;
			form['offset'].disabled = !perspective;
			form['fov'].disabled = !perspective;
			form['near'].disabled = !perspective;
			form['far'].disabled = !perspective;
			scene.enablePerspective = perspective;
		}
		form['perspective'].addEventListener('input', update_perspective);

		/**
		 * Perspective settings updater
		 */
		function update_perspective_settings() {
			const offset = parseFloat(form['offset'].value);
			const fov = degrees_to_radians(parseFloat(form['fov'].value));
			const near = parseFloat(form['near'].value);
			const far = parseFloat(form['far'].value);
			scene.setPerspectiveParameters(offset, fov, near, far);
		}
		form['offset'].addEventListener('input', update_perspective_settings);
		form['fov'].addEventListener('input', update_perspective_settings);
		form['near'].addEventListener('input', update_perspective_settings);
		form['far'].addEventListener('input', update_perspective_settings);

		//rotation
		const rotation_buttons = [];
		const rotation_group = document.getElementById('rotations');

		/**
		 * Rotation buttons change listener
		 * @this {HTMLButtonElement}
		 */
		function rotation_change() {
			rotation_buttons.forEach(b => b.classList.remove('selected'));
			this.classList.add('selected');
			const rotation = ROTATIONS[this.dataset['rotation']].value;
			//update scene with chosen rotation
			scene.rotation = rotation;
		}
		Object.entries(ROTATIONS).forEach(([id, rotation], index) => {
			const button = document.createElement('button');
			button.type = 'button';
			button.textContent = rotation.label;
			button.title = rotation.description;
			button.dataset['rotation'] = id;
			if(index === 0) {
				button.classList.add('selected');
			}
			button.addEventListener('click', rotation_change);
			rotation_group.appendChild(button);
			rotation_buttons.push(button);
		});

		//animation

		/**
		 * Animation updater
		 */
		function update_animation() {
			const animation = form['animation'].checked;
			if(animation_interval) {
				clearInterval(animation_interval);
			}
			if(animation) {
				animation_interval = setInterval(() => {
					//create a new rotation matrix
					const rotation_matrix = Matrix.RotationAxis(0.002, new Vector([1, 1, 1]));
					//"patch" rotation matrix
					scene.rotation = scene.rotation.multiply(rotation_matrix);
					Configuration.HighlightRotation(scene.rotation);
				}, 5);
			}
		}
		form['animation'].addEventListener('input', update_animation);

		//debug
		const debug_panel = document.getElementById('debug_panel');
		const debug_axes = document.getElementById('debug_axes');

		/**
		 * Debug updater
		 */
		function update_debug() {
			const debug = form['debug'].checked;
			if(debug) {
				debug_panel.style.visibility = 'visible';
				debug_axes.style.visibility = 'visible';
			}
			else {
				debug_panel.style.visibility = 'hidden';
				debug_axes.style.visibility = 'hidden';
			}
			scene.debug = debug;
		}
		form['debug'].addEventListener('input', update_debug);
		//print axis labels
		Object.values(AXES).forEach((axis, index) => {
			if(index > 0) {
				debug_axes.appendChild(document.createTextNode(', '));
			}
			const span = document.createElement('span');
			span.style.color = `rgb(${axis.color.map(c => c * 255).join(',')})`;
			span.textContent = axis.label;
			debug_axes.appendChild(span);
		});

		/**
		 * Position updater
		 */
		function update_position() {
			const position = Matrix.Translation(
				parseFloat(form['x_position'].value),
				parseFloat(form['y_position'].value),
				parseFloat(form['z_position'].value)
			);
			scene.getConstructions()[0].setPosition(position);
		}
		form.querySelectorAll('input[name="x_position"],input[name="y_position"],input[name="z_position"]').forEach(input => {
			input.addEventListener('input', update_position);
		});

		/**
		 * Rotation updater
		 */
		function update_rotation() {
			const rotation = Matrix.Rotation(
				degrees_to_radians(parseInt(form['x_rotation'].value)),
				degrees_to_radians(parseInt(form['y_rotation'].value)),
				degrees_to_radians(parseInt(form['z_rotation'].value))
			);
			scene.getConstructions()[0].setRotation(rotation);
		}
		form.querySelectorAll('input[name="x_rotation"],input[name="y_rotation"],input[name="z_rotation"]').forEach(input => {
			input.addEventListener('input', update_rotation);
		});

		form.querySelectorAll('input[type="range"]').forEach(input => {
			input.addEventListener('input', update_output);
		});

		/**
		 * Generate a state object from the current state
		 * It is not possible to rely only on  the scene to generate the current state
		 * That's because it would not work for some parameters
		 * For example, it is not possible to serialize the texture of the construction if this is an image, and that would be a waste of storage anyway
		 * Also, animation of the scene is not managed by the scene itself and would not be serialized
		 * Instead, rely on the state of the form for these parameters
		 * @returns {!State} The current state
		 */
		function serialize_state() {
			//build configuration object
			return {
				construction: {
					model: form['model'].value,
					filling: form['filling'].value,
					color: form['color'].value,
					texture: form['texture'].value,
					dimension: parseFloat(form['dimension'].value),
					coordinates: [
						parseFloat(form['x_position'].value),
						parseFloat(form['y_position'].value),
						parseFloat(form['z_position'].value)
					],
					angles: [
						parseInt(form['x_rotation'].value),
						parseInt(form['y_rotation'].value),
						parseInt(form['z_rotation'].value)
					]
				},
				rendering: {
					primitive: scene.primitive.name,
					effect: scene.effect.name
				},
				camera: {
					rotation: scene.rotation.elements,
					animation: form['animation'].checked,
					perspective: scene.enablePerspective,
					fov: scene.fov,
					offset: scene.offset,
					near: scene.near,
					far: scene.far
				},
				debug: scene.debug
			};
		}

		/**
		 * Restore the scene and the configuration form with the provided state
		 * @param {!State} state - The state object to use
		 */
		function restore_form_state(state) {
			//retrieve state or use default value
			//filling
			const filling = FILLING[state.construction.filling || DEFAULT_STATE.construction.filling];
			//color (only available if the filling is PLAIN)
			const color = COLORS[state.construction.color || DEFAULT_STATE.construction.color];
			//texture (only available if the filling is TEXTURE)
			const texture = TEXTURES[state.construction.texture || DEFAULT_STATE.construction.texture];

			//restore the construction
			//dimension
			const dimension = state.construction.dimension;
			//some models required more than one dimension
			const dimension_2 = dimension / 2;
			const dimension_3 = dimension / 4;
			//model
			const model = new MODELS[state.construction.model].value(dimension, dimension_2, dimension_3);

			//angles
			const angles = /**@type {[number, number, number]}*/ (state.construction.angles.map(degrees_to_radians));
			//construction
			const construction = new Construction(model, state.construction.coordinates, angles, filling.value, color.value, textures[texture.name]);
			scene.clear();
			scene.addConstruction(construction);

			scene.debug = state.debug;

			//construction
			form['model'].value = state.construction.model;
			form['dimension'].value = state.construction.dimension.toString();
			form['filling'].value = filling.name;
			//do not use the update filling function because scene must not be updated
			Array.prototype.forEach.call(color_group.querySelectorAll('input'), i => i.disabled = filling !== FILLING.PLAIN);
			Array.prototype.forEach.call(texture_group.querySelectorAll('input'), i => i.disabled = filling !== FILLING.TEXTURE);
			Array.prototype.forEach.call(color_group.querySelectorAll('input'), i => i.checked = false);
			Array.prototype.forEach.call(texture_group.querySelectorAll('input'), i => i.checked = false);
			form['color'].value = state.construction.color;
			form['texture'].value = state.construction.texture;
			form['x_position'].value = state.construction.coordinates[0].toString();
			form['y_position'].value = state.construction.coordinates[1].toString();
			form['z_position'].value = state.construction.coordinates[2].toString();
			form['x_rotation'].value = state.construction.angles[0].toString();
			form['y_rotation'].value = state.construction.angles[1].toString();
			form['z_rotation'].value = state.construction.angles[2].toString();

			//rendering
			form['primitive'].value = state.rendering.primitive;
			update_primitive();
			form['effect'].value = state.rendering.effect;
			update_effect();

			//camera
			scene.rotation = new Matrix(state.camera.rotation);
			form['animation'].checked = state.camera.animation;
			update_animation();
			form['perspective'].checked = state.camera.perspective;
			form['offset'].disabled = !state.camera.perspective;
			form['offset'].value = state.camera.offset.toString();
			form['fov'].disabled = !state.camera.perspective;
			form['fov'].value = radians_to_degrees(state.camera.fov).toString();
			form['near'].disabled = !state.camera.perspective;
			form['near'].value = state.camera.near.toString();
			form['far'].disabled = !state.camera.perspective;
			form['far'].value = state.camera.far.toString();
			scene.enablePerspective = state.camera.perspective;
			update_perspective_settings();

			//debug
			form['debug'].checked = state.debug;

			//initialize outputs current value
			form.querySelectorAll('input[type="range"]').forEach(input => {
				update_output.call(input);
			});
		}

		//reset
		document.getElementById('reset').addEventListener('click', () => {
			restore_form_state(DEFAULT_STATE);
		});

		//save state
		window.addEventListener('unload', () => {
			const state = serialize_state();
			const settings = JSON.stringify(state, undefined, '\t');
			localStorage.setItem(STATE_STORAGE_KEY, settings);
		});

		//restore stored state if any or fallback to the default state
		const settings = localStorage.getItem(STATE_STORAGE_KEY);
		const state = settings ? JSON.parse(settings) : DEFAULT_STATE;
		restore_form_state(state);
	},
	//highlight pre-configured rotation if any
	HighlightRotation: function(scene_rotation) {
		Object.entries(ROTATIONS).forEach(([id, rotation]) => {
			const button = document.querySelector(`#rotations > button[data-rotation=${id}]`);
			if(rotation.value.equals(scene_rotation)) {
				button.classList.add('selected');
			}
			else {
				button.classList.remove('selected');
			}
		});
	},
	//highlight pre-configured FOV if possible
	HighlightFOV: function(scene_fov) {
		const input = /**@type{HTMLInputElement}*/(document.getElementById('fov'));
		input.value = radians_to_degrees(scene_fov).toString();
		update_output.call(input);
	}
};
