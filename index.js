import {Matrix} from './tools/matrix.js';
import {Vector} from './tools/vector.js';
import {Scene} from './scene.js';
import {radians_to_degrees} from './helpers.js';
import {Configuration} from './configuration.js';
import {Animator} from './animator.js';

window.addEventListener('load', () => {
	//adjust canvas size
	const canvas = document.querySelector('canvas');

	/**
	 * Resize the canvas to match its bounding box
	 */
	function resize_canvas() {
		//set canvas size for CSS
		const {width, height} = canvas.parentElement.getBoundingClientRect();
		const dimension = Math.min(width, height) - 5;
		canvas.style.width = `${dimension}px`;
		canvas.style.height = `${dimension}px`;
		//set canvas size for drawing
		const pixel_ratio = window.devicePixelRatio;
		canvas.width = Math.round(dimension * pixel_ratio);
		canvas.height = Math.round(dimension * pixel_ratio);
	}

	resize_canvas();
	//resize the canvas when the containing window size is updated
	window.addEventListener('resize', resize_canvas);

	//initialize webgl context
	const gl = canvas.getContext('webgl2');
	if(!gl) {
		const error_dialog = /**@type {HTMLDialogElement}*/(document.getElementById('error'));
		error_dialog.textContent = 'WebGL2 is not supported by this browser';
		error_dialog.showModal();
	}

	//map interesting attributes
	const WEBGL_ATTRIBUTES = Object.freeze({
		VERSION: {value: gl.VERSION, label: 'Version'},
		VENDOR: {value: gl.VENDOR, label: 'Vendor'},
		RENDERER: {value: gl.RENDERER, label: 'Renderer'},
		MAX_TEXTURE_IMAGE_UNITS: {value: gl.MAX_TEXTURE_IMAGE_UNITS, label: 'Max texture image units'},
		MAX_TEXTURE_SIZE: {value: gl.MAX_TEXTURE_SIZE, label: 'Max texture size'}
	});

	//initialize scene
	const scene = new Scene(gl);

	(function() {
		/**@type {{x: number, y: number}}*/
		let reference_coordinates;
		/**@type {Matrix}*/
		let original_rotation_matrix;
		/**@type {Matrix}*/
		let inverted_original_rotation_matrix;

		/**
		 * Handle mouse move event
		 * @param {!MouseEvent} event - The mouse event provided by the browser
		 */
		function mouse_move(event) {
			//create a vector matching the movement of the mouse
			const move = new Vector([event.clientY - reference_coordinates.y, event.clientX - reference_coordinates.x, 0]);
			if(!move.isNull()) {
				//calculate the "real" move vector in the space (as if there was no rotation) using the inverse matrix
				const real_move = inverted_original_rotation_matrix.apply(move);
				//choose arbitrary the angle of the rotation depending on the amplitude of the mouse move
				const angle = move.norm() / 200;
				//create a new rotation matrix
				const mouse_rotation_matrix = Matrix.RotationAxis(angle, real_move);
				//"chain" rotation matrices by multiplying them
				//round resulting matrix to potentially highlight pre-configured rotation
				scene.rotation = original_rotation_matrix.multiply(mouse_rotation_matrix).round(2);
				Configuration.HighlightRotation(scene.rotation);
			}
		}

		canvas.addEventListener(
			'mousedown',
			event => {
				if(event.button === 0) {
					//retain the coordinates of the mouse event to perform the calculation relatively to this point
					reference_coordinates = {x: event.clientX, y: event.clientY};
					//keep track of the current rotation matrix and its inverse
					original_rotation_matrix = scene.rotation.clone();
					inverted_original_rotation_matrix = original_rotation_matrix.inverse();
					document.addEventListener('mousemove', mouse_move);
					document.body.style.cursor = 'move';
				}
			}
		);

		document.addEventListener(
			'mouseup',
			event => {
				if(event.button === 0) {
					document.body.style.cursor = 'auto';
					document.removeEventListener('mousemove', mouse_move);
				}
			}
		);
	})();

	const wheel_notch = Math.PI / 90;

	/**
	 * Handle mouse wheel event
	 * @param {!WheelEvent} event - The mouse wheel event
	 */
	function mouse_wheel(event) {
		let fov;
		if(event.deltaY < 0) {
			fov = Math.max(wheel_notch, scene.fov - wheel_notch);
		}
		else {
			fov = Math.min(Math.PI - wheel_notch, scene.fov + wheel_notch);
		}
		scene.setPerspectiveParameters(scene.offset, fov, scene.near, scene.far);
		Configuration.HighlightFOV(fov);
	}

	canvas.addEventListener('wheel', mouse_wheel, {passive: true});

	Configuration.Init(gl, scene);

	/**
	 * Display the provided matrix into the provided container
	 * @param {!Matrix} matrix - The matrix to convert into HTML
	 * @param {!HTMLElement} container - The container to add the result into
	 */
	function draw_matrix(matrix, container) {
		if(container.firstChild) {
			container.removeChild(container.firstChild);
		}
		const table = document.createElement('table');
		table.classList.add('matrix');
		for(let n = 0; n < matrix.getColumnCount(); n++) {
			const tr = document.createElement('tr');
			table.appendChild(tr);
			for(let m = 0; m < matrix.getRowCount(); m++) {
				const td = document.createElement('td');
				td.textContent = matrix.getElement(m, n).toString();
				tr.appendChild(td);
			}
		}
		container.appendChild(table);
	}

	const debug_attributes = document.getElementById('debug_attributes');
	Object.values(WEBGL_ATTRIBUTES).forEach(({value, label}) => {
		const row = document.createElement('tr');
		const key_cell = document.createElement('td');
		key_cell.textContent = label;
		row.appendChild(key_cell);
		const value_cell = document.createElement('td');
		value_cell.textContent = gl.getParameter(value);
		row.appendChild(value_cell);
		debug_attributes.appendChild(row);
	});

	/**
	 * Refresh the debug info at every refresh of the scene
	 * @param {!number} fps - The current FPS
	 */
	function refresh_debug(fps) {
		document.getElementById('debug_fps').textContent = fps?.toString() ?? '';
		document.getElementById('debug_fov').textContent = `${scene.fov.toFixed(2)} (${Math.round(radians_to_degrees(scene.fov))}°)`;
		draw_matrix(scene.rotation.map(e => parseFloat(e.toFixed(2))), document.getElementById('debug_rotation'));
	}

	const animator = new Animator(scene);
	animator.addListener(refresh_debug);
	animator.start();
});
