import {Matrix} from './tools/matrix.js';
import {Model} from './models/model.js';
import {Texture} from './texture.js';
import {PRIMITIVE_TYPES} from './enums.js';

/**
 * Represent a construction, i.e. the combination of a structure model and how it is represented
 * the class is mutable
 */
export class Construction {
	/**
	 * Construct a construction
	 * @param {!Model} model - The model of the structure
	 * @param {[number, number, number]} coordinates - The position coordinates of the structure
	 * @param {[number, number, number]} angles - The rotation angles of the structure
	 * @param {number} filling - How the structure should be filled
	 * @param {[number, number, number, number]} color - The color of the structure
	 * @param {Texture} texture - The texture to apply to the structure
	 */
	constructor(model, coordinates, angles, filling, color, texture) {
		this.model = model;
		this.position = Matrix.Translation(...coordinates);
		this.rotation = Matrix.Rotation(...angles);
		this.filling = filling;
		this.color = color;
		this.texture = texture;
	}
}

export class PreparedConstruction {
	#construction;

	/**@type {WebGLBuffer}*/
	verticesBuffer;
	/**@type {{POINTS: WebGLBuffer, LINES: WebGLBuffer, SURFACES: WebGLBuffer}}*/
	indicesBuffers = {POINTS: undefined, LINES: undefined, SURFACES: undefined};

	/**@type {WebGLBuffer}*/
	colorBuffer;
	/**@type {WebGLBuffer}*/
	mappingBuffer;

	/**@type {WebGLTexture}*/
	texture;

	/**
	 * Construct a prepared construction
	 * @param {!WebGL2RenderingContext} gl - The WebGL rendering context
	 * @param {!Construction} structure - A structure
	 */
	constructor(gl, structure) {
		this.gl = gl;
		this.#construction = structure;
	}

	createModelBuffers() {
		const model = this.#construction.model;

		//vertices
		this.verticesBuffer = this.gl.createBuffer();
		this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.verticesBuffer);
		//upload the data for the vertices buffer to the GPU
		this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(model.getVertices()), this.gl.STATIC_DRAW);

		//indices
		for(const key of Object.keys(PRIMITIVE_TYPES)) {
			const indices = model.getIndices(key);
			const indices_buffer = this.gl.createBuffer();
			this.gl.bindBuffer(this.gl.ELEMENT_ARRAY_BUFFER, indices_buffer);
			//upload the data for the indices buffer to the GPU
			this.gl.bufferData(this.gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), this.gl.STATIC_DRAW);
			this.indicesBuffers[key] = indices_buffer;
		}

		//colors
		this.colorsBuffer = this.gl.createBuffer();
		this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.colorsBuffer);
		//upload the data for the vertices buffer to the GPU
		this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(model.getColors()), this.gl.STATIC_DRAW);

		//mapping
		this.mappingBuffer = this.gl.createBuffer();
		this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.mappingBuffer);
		//upload the data for the texture coordinates buffer to the GPU
		this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array(model.getTextureCoordinates()), this.gl.STATIC_DRAW);
	}

	createTexture() {
		const texture = this.#construction.texture;

		this.texture = this.gl.createTexture();
		this.gl.bindTexture(this.gl.TEXTURE_2D, this.texture);

		const {width, height} = texture.getDimension();
		//@ts-ignore the signature of Texture::getData is not accepted by WebGL2RenderingContext::texImage2D (see here https://github.com/microsoft/TypeScript/issues/14107)
		this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA, width, height, 0, this.gl.RGBA, this.gl.UNSIGNED_BYTE, texture.getData());

		//configure how the texture is displayed
		//do not repeat the picture in both directions
		this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_S, this.gl.CLAMP_TO_EDGE);
		this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_WRAP_T, this.gl.CLAMP_TO_EDGE);

		//no need to generate mipmap (use when the texture is bigger than the surface it is applied to)
		//this.gl.generateMipmap(this.gl.TEXTURE_2D);

		//configure filtering
		//always choose one pixel (the nearest) from the biggest mip to not display a blurry texture (because of blended pixels)
		this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MIN_FILTER, this.gl.NEAREST);
		this.gl.texParameteri(this.gl.TEXTURE_2D, this.gl.TEXTURE_MAG_FILTER, this.gl.NEAREST);

		//flip the orientation of the image on the y-axis, may be needed because images have their origin in the upper-left corner but WebGL expects the origin of an image to be in the lower-left corner
		//this.gl.pixelStorei(this.gl.UNPACK_FLIP_Y_WEBGL, true);
	}

	deleteModelBuffers() {
		if(this.verticesBuffer) {
			this.gl.deleteBuffer(this.verticesBuffer);
		}
		Object.values(this.indicesBuffers).filter(b => b).forEach(b => this.gl.deleteBuffer(b));
		if(this.colorsBuffer) {
			this.gl.deleteBuffer(this.colorsBuffer);
		}
		if(this.mappingBuffer) {
			this.gl.deleteBuffer(this.mappingBuffer);
		}
	}

	deleteTexture() {
		if(this.texture) {
			this.gl.deleteTexture(this.texture);
		}
	}

	delete() {
		this.deleteModelBuffers();
		this.deleteTexture();
	}

	prepare() {
		this.createModelBuffers();
		this.createTexture();
	}

	/**
	 * Get the model of the structure
	 * @returns {Model} - The model of the structure
	 */
	getModel() {
		return this.#construction.model;
	}

	/**
	 * Set the model of the structure and update the associated buffers
	 * @param {Model} model - The model to set
	 */
	setModel(model) {
		this.#construction.model = model;

		this.deleteModelBuffers();
		this.createModelBuffers();
	}

	/**
	 * Get the position of the structure
	 * @returns {Matrix} - The position of the structure
	 */
	getPosition() {
		return this.#construction.position;
	}

	/**
	 * Set the position of the structure
	 * @param {Matrix} position - The position to set
	 */
	setPosition(position) {
		this.#construction.position = position;
	}

	/**
	 * Get the rotation of the structure
	 * @returns {Matrix} - The rotation of the structure
	 */
	getRotation() {
		return this.#construction.rotation;
	}

	/**
	 * Set the rotation of the underlying structure
	 * @param {Matrix} rotation - The rotation to set
	 */
	setRotation(rotation) {
		this.#construction.rotation = rotation;
	}

	/**
	 * Get the filling of the structure
	 * @returns {number} - The filling of the structure
	 */
	getFilling() {
		return this.#construction.filling;
	}

	/**
	 * Set the filling of the structure
	 * @param {number} filling - The filling to set
	 */
	setFilling(filling) {
		this.#construction.filling = filling;
	}

	/**
	 * Get the color of the structure
	 * @returns {[number, number, number, number]} - The color of the structure
	 */
	getColor() {
		return this.#construction.color;
	}

	/**
	 * Set the color of the structure
	 * @param {[number, number, number, number]} color - The color to set
	 */
	setColor(color) {
		this.#construction.color = color;
	}

	/**
	 * Get the texture of the structure
	 * @returns {Texture} - The texture of the structure
	 */
	getTexture() {
		return this.#construction.texture;
	}

	/**
	 * Set the texture of the structure and update the associated buffers
	 * @param {Texture} texture - The texture to set
	 */
	setTexture(texture) {
		this.#construction.texture = texture;

		this.deleteTexture();
		this.createTexture();
	}
}
