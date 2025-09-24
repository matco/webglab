import {CompositeModel} from './composite_model.js';
import {RectangularCuboid} from './cuboid.js';
import {Structure} from './structure.js';
import {Model} from './model.js';

/**
 * Class representing an F letter cube
 * @class
 * @implements {Model}
 */
export class LetterF extends CompositeModel {
	/**
	 * @param {!number} dimension - The dimension of the F letter
	 */
	constructor(dimension) {
		const height = dimension;
		const width = dimension * 0.75;
		const depth = dimension / 4;

		const stem = new Structure(
			new RectangularCuboid(width / 3, height, depth),
			[-width / 3, 0, 0],
			[0, 0, 0]
		);
		const hat = new Structure(
			new RectangularCuboid(width / 3 * 2, height / 4, depth),
			[width / 6, height / 2 - height / 8, 0],
			[0, 0, 0]
		);
		const stroke = new Structure(
			new RectangularCuboid(width / 3, height / 4, depth),
			[0, -height / 8, 0],
			[0, 0, 0]
		);


		super([stem, hat, stroke]);
	}
}
