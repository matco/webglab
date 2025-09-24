/**
 * Interface for classes that represent a texture
 * it would be nice to have only one class to handle a texture: in the end, just the pixels are needed
 * so the goal is too convert any source into an array of pixels data
 *
 * the problem is it's not easy to retrieve the pixels from an image
 *
 * the common method is to create a canvas, draw the image in it, and retrieve the pixels from the canvas (Image > Canvas > ImageData)
 * this is not reliable as canvas are premultiplied (see here https://stackoverflow.com/questions/50664018/gl-teximage2d-works-with-image-but-not-with-imagedata)
 *
 * it would also be possible to use the ImageBitmap API (Image > ImageBitMap), but there is no API to retrieve pixels form an ImageBitMap
 *
 * fortunately, the WebGL2RenderingContext::texImage2D method accepts a wide range of sources, and an Image or an ImageBitMap can be provided directly
 * the different classes implementing that interface must provide an object that is compatible with the signature of WebGL2RenderingContext::texImage2D
 * @interface
 */
export class Texture {
	/**
	 * Initialize the texture, for example by loading an image from a file
	 * @returns {Promise<Texture>} - A promise that resolves with the current object when the texture is loaded
	 */
	init() {
		return Promise.resolve(this);
	}

	/**
	 * Get the dimension of the texture
	 * @returns {!{width: number, height: number}} - The dimension (width and height) of the texture
	 * @throws {Error} - Must be implemented
	 */
	getDimension() {
		throw new Error('Not implemented');
	}

	/**
	 * Get the largest side of the texture, either width or height
	 * @returns {!number} - The largest side among width or height
	 */
	getLargestSide() {
		const dimension = this.getDimension();
		return Math.max(dimension.width, dimension.height);
	}

	/**
	 * Check if the largest side of the texture is smaller than the provided size
	 * @param {number} size - The maximum acceptable size
	 * @returns {!boolean} - True if the largest side is smaller than the provided size
	 */
	isSmallerThan(size) {
		return this.getLargestSide() < size;
	}

	/**
	 * Get the data of the texture
	 * @returns {HTMLImageElement | Uint8Array} - The data of the texture that match an accepted type for WebGL2RenderingContext::texImage2D
	 * @throws {Error} - Must be implemented
	 */
	getData() {
		throw new Error('Not implemented');
	}
}

/**
 * Class representing a texture generated from an image
 * @class
 * @implements {Texture}
 */
export class ImageTexture extends Texture {
	/**@type HTMLImageElement*/
	#image;

	/**
	 * Create a texture from an image filename
	 * @param {string} filename - The filename of the source image
	 */
	constructor(filename) {
		super();
		this.#image = new Image();
		this.#image.src = `textures/${filename}`;
	}

	/**
	 * Initialize the texture by loading the source image
	 * @override
	 * @returns {Promise<ImageTexture>} - A promise that resolves with the current object
	 */
	init() {
		if(this.#image.complete) {
			return Promise.resolve(this);
		}
		return new Promise(resolve => {
			this.#image.addEventListener('load', () => {
				resolve(this);
			});
		});
	}

	/**
	 * @override
	 */
	getDimension() {
		return {width: this.#image.width, height: this.#image.height};
	}

	/**
	 * @override
	 */
	getData() {
		return this.#image;
	}
}

/**
 * Class representing a texture from an array of pixel data
 * @class
 * @implements {Texture}
 */
export class RawTexture extends Texture {
	/**@type Uint8Array*/
	#data;
	/**@type number*/
	#width;
	/**@type number*/
	#height;

	/**
	 * Create a texture from raw pixel data
	 * @param {Uint8Array} data - The texture data
	 * @param {number} width - The texture width
	 * @param {number} height - The texture height
	 */
	constructor(data, width, height) {
		super();
		this.#data = data;
		this.#width = width;
		this.#height = height;
	}

	/**
	 * @override
	 */
	getDimension() {
		return {width: this.#width, height: this.#height};
	}

	/**
	 * @override
	 */
	getData() {
		return this.#data;
	}
}
