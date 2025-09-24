import {AXES, COLORS, EFFECTS, PRIMITIVE_TYPES, ROTATIONS} from './enums.js';
import {make_perspective} from './helpers.js';
import {Matrix} from './tools/matrix.js';
import {PreparedConstruction, Construction} from './construction.js';

const vertex_shader_source = `
//configure the precision (mediump means "medium precision")
precision mediump float;

//homogeneous model view matrix (combining rotation and translation) to apply to the construction
//by convention, it is called the model_view_matrix
uniform mat4 model_view_matrix;

//homogeneous projection matrix (combining perspective and rotation)
//by convention, it is called the projection_matrix
uniform mat4 projection_matrix;

//choose the kind of filling
//precision is required for variables shared between the vertex and fragment shaders
uniform highp int filling;

//apply an effect to the color
//precision is required for variables shared between the vertex and fragment shaders
uniform highp int effect;

//color may be provided as a uniform for static color
//red, green, blue, alpha
uniform vec4 static_color;

//red, green, blue, alpha
attribute vec4 color;

//x, y
attribute vec2 mapping;

//x, y, z
attribute vec3 position;

//varying variables used in the fragment shader
varying vec4 custom_color;
varying highp vec2 texture_coordinate;

void main(void) {
	//gl_Position is only used when rendering mode is set to points
	gl_PointSize = 2.0;
	//gl_Position is a special variable a vertex shader is responsible for setting
	gl_Position = projection_matrix * model_view_matrix * vec4(position, 1.0);

	//in any case update the texture coordinates
	texture_coordinate = mapping;

	//choose the kind of filling
	if(filling == 0) {
		custom_color = static_color;
	}
	else if(filling == 1) {
		custom_color = color;
	}

	//apply an effect to the color
	if(effect == 1) {
		//modify the color depending on the depth of the vertex
		float darkening = (1.0 - gl_Position[2]) / 2.0;
		custom_color = vec4(custom_color[0] * darkening, custom_color[1] * darkening, custom_color[2] * darkening, 1.0);
	}
}
`;

const fragment_shader_source = `
//configure the precision (mediump means "medium precision")
precision mediump float;

//choose the kind of filling
//precision is required for variables shared between the vertex and fragment shaders
uniform highp int filling;

//color may be provided by the vertex shader
//red, green, blue, alpha
varying vec4 custom_color;

//a texture may be used and its coordinates provided by the vertex shader
uniform sampler2D sampler;
varying highp vec2 texture_coordinate;

void main(void) {
	vec4 final_color;
	if(filling == 2) {
		final_color = texture2D(sampler, texture_coordinate);
	}
	else {
		final_color = custom_color;
	}
	//gl_FragColor is a special variable a fragment shader is responsible for setting
	gl_FragColor = final_color;
}
`;

/**
 * Create shader, load its source and compile it
 * @param {!WebGL2RenderingContext} gl - The WebGL rendering context
 * @param {!number} type - The type of the shader
 * @param {!string} source - The source of the shader
 * @returns {WebGLShader} - A WebGL shader
 * @throws {Error} - If an error occurred during shader creation
 */
function create_shader(gl, type, source) {
	const shader = gl.createShader(type);
	gl.shaderSource(shader, source);
	gl.compileShader(shader);

	const success = gl.getShaderParameter(shader, gl.COMPILE_STATUS);
	if(success) {
		return shader;
	}

	throw new Error(`An error occurred while creating the shader: ${gl.getShaderInfoLog(shader)}`);
}

/**
 * Create program and attach shaders
 * @param {!WebGL2RenderingContext} gl - The WebGL rendering context
 * @param {!WebGLShader} vertex_shader - A vertex shader
 * @param {!WebGLShader} fragment_shader - A fragment shader
 * @returns {WebGLProgram} - A WebGL program containing the vertex and fragment shaders
 * @throws {Error} - If an error occurred during program creation
 */
function create_program(gl, vertex_shader, fragment_shader) {
	const program = gl.createProgram();
	gl.attachShader(program, vertex_shader);
	gl.attachShader(program, fragment_shader);
	gl.linkProgram(program);

	const success = gl.getProgramParameter(program, gl.LINK_STATUS);
	if(success) {
		return program;
	}

	throw new Error(`An error occurred while creating the program: ${gl.getProgramInfoLog(program)}`);
}

class Scene {
	static FLIP_MATRIX = Matrix.Scale(1, 1, -1);

	/**
	 * Default parameters used for the scene
	 */
	static DEFAULT_STATE = {
		debug: true,
		rendering: {
			primitive: PRIMITIVE_TYPES.SURFACES,
			effect: EFFECTS.NONE
		},
		camera: {
			//rotation must be stored as a matrix (not as one of the enum values) because it can be any value
			rotation: ROTATIONS.Z_BACK.value,
			perspective: true,
			fov: Math.PI / 2,
			offset: 2,
			near: 0.5,
			far: 20
		}
	};

	/**
	 * An array containing all the prepared constructions (constructions associated with their buffers and texture)
	 * The construction buffers will be created when the construction is added to the scene
	 * The construction buffers will be deleted when the construction is removed from the scene
	 * @type {PreparedConstruction[]}
	 */
	#constructions = [];

	#debug = Scene.DEFAULT_STATE.debug;

	#primitive = Scene.DEFAULT_STATE.rendering.primitive;
	#effect = Scene.DEFAULT_STATE.rendering.effect;

	#rotation = Scene.DEFAULT_STATE.camera.rotation;
	#enablePerspective = Scene.DEFAULT_STATE.camera.perspective;
	#offset = Scene.DEFAULT_STATE.camera.offset;
	#fov = Scene.DEFAULT_STATE.camera.fov;
	#near = Scene.DEFAULT_STATE.camera.near;
	#far = Scene.DEFAULT_STATE.camera.far;

	/**
	 * Construct a scene
	 * @param {!WebGL2RenderingContext} gl - The WebGL rendering context
	 */
	constructor(gl) {
		this.gl = gl;

		//create the shaders
		const fragment_shader = create_shader(this.gl, this.gl.FRAGMENT_SHADER, fragment_shader_source);
		const vertex_shader = create_shader(this.gl, this.gl.VERTEX_SHADER, vertex_shader_source);

		//create the shader program
		this.program = create_program(this.gl, vertex_shader, fragment_shader);

		//retrieve program variables
		this.modelViewMatrixUniform = this.gl.getUniformLocation(this.program, 'model_view_matrix');
		this.projectionMatrixUniform = this.gl.getUniformLocation(this.program, 'projection_matrix');

		this.staticColorUniform = this.gl.getUniformLocation(this.program, 'static_color');
		this.fillingUniform = this.gl.getUniformLocation(this.program, 'filling');
		this.effectUniform = this.gl.getUniformLocation(this.program, 'effect');
		this.samplerUniform = gl.getUniformLocation(this.program, 'sampler');

		this.positionAttribute = this.gl.getAttribLocation(this.program, 'position');
		this.colorAttribute = this.gl.getAttribLocation(this.program, 'color');
		this.mappingAttribute = gl.getAttribLocation(this.program, 'mapping');

		this.updatePerspective();

		this.axes = {};
		//prepare axes buffers
		Object.entries(AXES).forEach(([key, axis]) => {
			this.axes[key] = {};
			this.axes[key].color = axis.color;
			this.axes[key].buffer = this.gl.createBuffer();
			this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.axes[key].buffer);
			this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array([0, 0, 0, ...axis.coordinates]), this.gl.STATIC_DRAW);
		});
	}

	updatePerspective() {
		const aspect = this.gl.canvas.width / this.gl.canvas.height;
		this.perspective = make_perspective(this.#fov, aspect, this.#near, this.#far);
	}

	//Getters and setters for private properties
	get debug() {
		return this.#debug;
	}

	set debug(value) {
		this.#debug = value;
	}

	get primitive() {
		return this.#primitive;
	}

	set primitive(value) {
		this.#primitive = value;
	}

	get effect() {
		return this.#effect;
	}

	set effect(value) {
		this.#effect = value;
	}

	get rotation() {
		return this.#rotation;
	}

	set rotation(value) {
		this.#rotation = value;
	}

	get enablePerspective() {
		return this.#enablePerspective;
	}

	set enablePerspective(value) {
		this.#enablePerspective = value;
	}

	get offset() {
		return this.#offset;
	}

	get fov() {
		return this.#fov;
	}

	get near() {
		return this.#near;
	}

	get far() {
		return this.#far;
	}

	setPerspectiveParameters(offset, fov, near, far) {
		this.#offset = offset;
		this.#fov = fov;
		this.#near = near;
		this.#far = far;
		this.updatePerspective();
	}

	getConstructions() {
		return this.#constructions;
	}

	/**
	 * Add a construction to the scene
	 * @param {!Construction} construction - The construction to add in the scene
	 */
	addConstruction(construction) {
		const prepared_construction = new PreparedConstruction(this.gl, construction);
		prepared_construction.prepare();
		this.#constructions.push(prepared_construction);
	}

	/**
	 * Clear the scene
	 */
	clear() {
		this.#constructions.forEach(c => c.delete());
		this.#constructions.length = 0;
	}

	/**
	 * Destroy the scene and release WebGL resources
	 */
	destroy() {
		this.clear();
		//delete axes buffers
		Object.values(this.axes).forEach(axis => {
			this.gl.deleteBuffer(axis.buffer);
		});
		//delete program and shaders
		this.gl.deleteProgram(this.program);
	}

	draw() {
		//configure viewport
		this.gl.viewport(0, 0, this.gl.canvas.width, this.gl.canvas.height);

		//reset the canvas
		//set color to black, fully opaque
		this.gl.clearColor(0, 0, 0, 1);
		this.gl.clearDepth(1.0);
		//clear the color as well as the depth buffer
		this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);

		//enable depth testing so if a square is behind another square it won't be drawn
		this.gl.enable(this.gl.DEPTH_TEST);
		//near things obscure far things
		this.gl.depthFunc(this.gl.LEQUAL);

		//use shader program
		this.gl.useProgram(this.program);

		//create projection matrix
		const composition = [this.#rotation.complete(4)];
		if(this.#enablePerspective) {
			//flip the scene before applying the perspective so scene orientation matches the non-perspective mode
			composition.push(Scene.FLIP_MATRIX);
			//move scene back along the z-axis to fit inside frustum
			const back = Matrix.Translation(0, 0, -this.#offset);
			composition.push(back);
			//apply the configured perspective
			composition.push(this.perspective);
		}
		const projection = Matrix.Compose(...composition);

		//set projection matrix (that combines rotation and perspective)
		this.gl.uniformMatrix4fv(this.projectionMatrixUniform, false, new Float32Array(projection.flatten()));

		//draw the axes
		if(this.#debug) {
			Object.values(this.axes).forEach(axis => {
				//reset filling
				this.gl.uniform1i(this.fillingUniform, 0);
				//disable effect
				this.gl.uniform1i(this.effectUniform, 0);
				//set static color
				const color = axis.color;
				this.gl.uniform4f(this.staticColorUniform, color[0], color[1], color[2], color[3]);

				//disable unused attributes
				this.gl.disableVertexAttribArray(this.colorAttribute);
				this.gl.disableVertexAttribArray(this.mappingAttribute);

				//reset model view matrix
				this.gl.uniformMatrix4fv(this.modelViewMatrixUniform, false, new Float32Array(Matrix.Identity(4).flatten()));

				//bind the vertices buffer
				this.gl.bindBuffer(this.gl.ARRAY_BUFFER, axis.buffer);
				//tell the attribute how to get data out of vertices buffer
				this.gl.vertexAttribPointer(this.positionAttribute, 3, this.gl.FLOAT, false, 0, 0);
				//turn on the position attribute
				this.gl.enableVertexAttribArray(this.positionAttribute);
				//draw
				this.gl.drawArrays(this.gl.LINES, 0, 2);
			});
		}

		//draw constructions
		this.#constructions.forEach(element => {
			//set filling
			this.gl.uniform1i(this.fillingUniform, element.getFilling());
			//set effect
			this.gl.uniform1i(this.effectUniform, this.#effect.value);
			//set static color
			const color = element.getColor();
			this.gl.uniform4f(this.staticColorUniform, color[0], color[1], color[2], color[3]);

			//set dynamic color
			//bind the color buffer
			this.gl.bindBuffer(this.gl.ARRAY_BUFFER, element.colorsBuffer);
			//tell the attribute how to get data out of colors buffer
			this.gl.vertexAttribPointer(this.colorAttribute, 4, this.gl.FLOAT, false, 0, 0);
			//turn on the color attribute
			this.gl.enableVertexAttribArray(this.colorAttribute);

			//set texture coordinates
			//bind the texture coordinates buffer
			const mapping_buffer = element.mappingBuffer;
			this.gl.bindBuffer(this.gl.ARRAY_BUFFER, mapping_buffer);
			//tell the attribute how to get data out of texture coordinates buffer
			this.gl.vertexAttribPointer(this.mappingAttribute, 2, this.gl.FLOAT, false, 0, 0);
			//turn on the texture coordinate attribute
			this.gl.enableVertexAttribArray(this.mappingAttribute);

			//activate texture unit
			this.gl.activeTexture(this.gl.TEXTURE0);
			//bind the texture
			this.gl.bindTexture(this.gl.TEXTURE_2D, element.texture);
			//set the sampler to texture unit 0
			this.gl.uniform1i(this.samplerUniform, 0);

			//set model view matrix (that combines rotation and translation of the construction)
			const model_view = Matrix.Compose(element.getRotation().complete(4), element.getPosition());
			this.gl.uniformMatrix4fv(this.modelViewMatrixUniform, false, new Float32Array(model_view.flatten()));

			//bind the vertices buffer
			this.gl.bindBuffer(this.gl.ARRAY_BUFFER, element.verticesBuffer);
			//tell the attribute how to get data out of vertices buffer
			this.gl.vertexAttribPointer(this.positionAttribute, 3, this.gl.FLOAT, false, 0, 0);
			//turn on the position attribute
			this.gl.enableVertexAttribArray(this.positionAttribute);
			//bind the indices buffer
			const indices_buffer = element.indicesBuffers[this.#primitive.name];
			this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, indices_buffer);

			//draw
			const model = element.getModel();
			const primitive = model.getIndicesPrimitive(this.#primitive.name);
			const indices = model.getIndices(this.#primitive.name);
			this.gl.drawElements(primitive, indices.length, this.gl.UNSIGNED_SHORT, 0);

			//in debug mode, if surfaces are drawn, draw the edges of the model
			if(this.#debug && this.#primitive === PRIMITIVE_TYPES.SURFACES) {
				//reset filling
				this.gl.uniform1i(this.fillingUniform, 0);
				//disable effect
				this.gl.uniform1i(this.effectUniform, 0);
				//set static color
				const color = COLORS.RED.value;
				this.gl.uniform4f(this.staticColorUniform, color[0], color[1], color[2], color[3]);

				//disable unused attributes
				this.gl.disableVertexAttribArray(this.colorAttribute);
				this.gl.disableVertexAttribArray(this.mappingAttribute);

				//bind the indices buffer
				const indices_buffer = element.indicesBuffers[PRIMITIVE_TYPES.LINES.name];
				this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, indices_buffer);
				//draw the edges
				const primitive = model.getIndicesPrimitive(PRIMITIVE_TYPES.LINES.name);
				const indices = model.getIndices(PRIMITIVE_TYPES.LINES.name);
				this.gl.drawElements(primitive, indices.length, this.gl.UNSIGNED_SHORT, 0);
			}
		});
	}
}

export {Scene};
