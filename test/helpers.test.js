/*eslint-env mocha*/

import * as assert from 'assert';
import {make_perspective, degrees_to_radians, radians_to_degrees, transform_color, spread} from '../helpers.js';

describe('helpers', function() {
	describe('#degrees_to_radians', function() {
		it('converts degrees to radians properly', function() {
			assert.strictEqual(degrees_to_radians(180), Math.PI);
		});
	});

	describe('#radians_to_degrees', function() {
		it('converts radians to degrees properly', function() {
			assert.strictEqual(radians_to_degrees(Math.PI), 180);
		});
	});

	describe('#transform_color', function() {
		it('transforms the color properly', function() {
			assert.deepStrictEqual(transform_color([1, 0.5, 0, 1]), [255, 128, 0, 255]);
		});
	});

	describe('#spread', function() {
		it('spreads an array properly', function() {
			assert.deepStrictEqual(spread([1, 2], 3), [1, 2, 1, 2, 1, 2]);
		});
	});

	describe('#make_perspective', function() {
		it('creates a perspective matrix', function() {
			const perspective = make_perspective(Math.PI / 2, 1, 1, 10);
			assert.strictEqual(perspective.getRowCount(), 4);
			assert.strictEqual(perspective.getColumnCount(), 4);
		});
		it('throws an exception if near and far are equal', function() {
			assert.throws(() => make_perspective(Math.PI / 2, 1, 1, 1));
		});
	});
});
