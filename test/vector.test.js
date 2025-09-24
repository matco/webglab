/*eslint-env mocha*/

import * as assert from 'assert';
import {Vector} from '../tools/vector.js';

describe('Vector', function() {
	//sample vectors
	const vector = new Vector([1, 0, 5]);

	describe('#equals', function() {
		it('considers 2 empty vectors equal', function() {
			assert.ok(new Vector([]).equals(new Vector([])));
		});
		it('considers 2 identical vectors equal', function() {
			const same = new Vector([1, 0, 5]);
			assert.ok(vector.equals(same));
		});
		it('considers 2 different vectors not equal', function() {
			const different1 = new Vector([1, 0, 6]);
			assert.ok(!vector.equals(different1));

			const different2 = new Vector([1, 0, 5, 1]);
			assert.ok(!vector.equals(different2));

			const different3 = new Vector([1, 0]);
			assert.ok(!vector.equals(different3));
		});
	});

	describe('#clone', function() {
		it('clones properly', function() {
			const clone = vector.clone();
			assert.strictEqual(clone.components.length, vector.components.length);
			assert.ok(clone.equals(vector));
		});
	});

	describe('#isNull', function() {
		it('checks properly', function() {
			assert.ok(Vector.EMPTY.isNull());
			assert.ok(new Vector([0]).isNull());
			assert.ok(new Vector([0, 0]).isNull());
			assert.ok(!vector.isNull());
		});
	});

	describe('#isEmpty', function() {
		it('checks properly', function() {
			assert.ok(new Vector([]).isEmpty());
			assert.ok(!new Vector([0]).isEmpty());
			assert.ok(!vector.isEmpty());
		});
	});

	describe('#map', function() {
		it('maps properly', function() {
			let vector, expected;

			vector = new Vector([]);
			expected = new Vector([]);
			assert.ok(vector.map(c => c / 2).equals(expected));

			vector = new Vector([1, 0, 5]);
			expected = new Vector([2, 0, 10]);
			assert.ok(vector.map(c => c * 2).equals(expected));
		});
	});

	describe('#getDimension', function() {
		it('returns correct dimension', function() {
			assert.strictEqual(Vector.EMPTY.getDimension(), 0);
			assert.strictEqual(vector.getDimension(), 3);
		});
	});

	describe('#getComponent', function() {
		it('throws an error for negative index', function() {
			assert.throws(() => vector.getComponent(-1));
		});
		it('throws an error if index is greater than the dimension', function() {
			assert.throws(() => vector.getComponent(3));
		});
		it('returns the correct component', function() {
			assert.strictEqual(vector.getComponent(0), 1);
			assert.strictEqual(vector.getComponent(2), 5);
		});
	});

	describe('#complete', function() {
		it('returns a vector with the specified dimension', function() {
			const vector = new Vector([1, 0, 5]);
			const completed_vector = vector.complete(5);
			assert.strictEqual(completed_vector.getDimension(), 5);
			assert.ok(completed_vector.equals(new Vector([1, 0, 5, 0, 0])));
		});

		it('fills the additional components with the specified value', function() {
			const vector = new Vector([1]);
			const completed_vector = vector.complete(3, 2);
			assert.strictEqual(completed_vector.getDimension(), 3);
			assert.ok(completed_vector.equals(new Vector([1, 2, 2])));
		});
	});

	describe('#scalar', function() {
		it('multiplies correctly', function() {
			const multiplied = vector.scalar(1.5);
			assert.ok(multiplied.equals(new Vector([1.5, 0, 7.5])));
		});
	});

	describe('#round', function() {
		it('rounds to integers by default', function() {
			const vector = new Vector([1.7, 2.3, 3.8]);
			assert.ok(vector.round().equals(new Vector([2, 2, 4])));
		});
		it('rounds to specified decimal places', function() {
			const vector = new Vector([1.234, 2.567, 3.891]);
			assert.ok(vector.round(2).equals(new Vector([1.23, 2.57, 3.89])));
		});
		it('handles negative numbers correctly', function() {
			const vector = new Vector([-1.7, -2.3, -3.8]);
			assert.ok(vector.round().equals(new Vector([-2, -2, -4])));
		});
		it('handles zero decimal places', function() {
			const vector = new Vector([1.5, 2.5, 3.5]);
			assert.ok(vector.round(0).equals(new Vector([2, 3, 4])));
		});
		it('works with the empty vector', function() {
			const empty_vector = new Vector([]);
			assert.ok(empty_vector.round(2).equals(new Vector([])));
		});
	});

	describe('#add', function() {
		it('throws an error if vector dimensions do not match', function() {
			assert.throws(() => vector.add(new Vector([1, 2])));
		});
		it('adds correctly', function() {
			const added = vector.add(new Vector([1, 2, 3]));
			assert.ok(added.equals(new Vector([2, 2, 8])));
		});
	});

	describe('#dot', function() {
		it('throws an error if vector dimensions do not match', function() {
			assert.throws(() => vector.dot(new Vector([1, 2])));
		});
		it('calculates dot product properly', function() {
			const multiplied = vector.dot(new Vector([1, 2, 3]));
			assert.strictEqual(multiplied, 16);
		});
	});

	describe('#norm', function() {
		it('calculates the norm properly', function() {
			assert.strictEqual(vector.norm(), Math.sqrt(26));
		});
	});

	describe('#Null', function() {
		it('creates the null vector properly', function() {
			const null0 = Vector.EMPTY;
			assert.ok(Vector.Null(0).equals(null0));
			assert.ok(Vector.Null(0).isNull());

			const null3 = new Vector([0, 0, 0]);
			assert.ok(Vector.Null(3).equals(null3));
			assert.ok(Vector.Null(3).isNull());
		});
	});
});
