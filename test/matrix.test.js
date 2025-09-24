/*eslint-env mocha*/

import * as assert from 'assert';
import {Matrix} from '../tools/matrix.js';
import {Vector} from '../tools/vector.js';

describe('Matrix', function() {
	//sample matrices
	const matrix = new Matrix([
		[1, 0, 5],
		[2, 1, 6],
		[3, 4, 0]
	]);

	const matrix23 = new Matrix([
		[-1, 0, 6],
		[0, 0.5, 9]
	]);

	describe('#constructor', function() {
		it('throws an error if elements is undefined', function() {
			assert.throws(() => new Matrix(undefined));
		});
		it('does not mutate the provided elements array', function() {
			const elements = [[1, 2], [3, 4]];
			const matrix = new Matrix(elements);
			assert.deepStrictEqual(matrix.elements, elements);
			elements[0][0] = 5;
			assert.equal(matrix.elements[0][0], 1);
			elements[1] = [5, 6];
			assert.equal(matrix.elements[1][0], 3);
			assert.equal(matrix.elements[1][1], 4);
			assert.deepStrictEqual(matrix.elements, [[1, 2], [3, 4]]);
		});
	});

	describe('#equals', function() {
		it('considers 2 empty matrices equal', function() {
			assert.ok(new Matrix([]).equals(new Matrix([])));
		});
		it('considers 2 identical matrices equal', function() {
			const same = new Matrix([
				[1, 0, 5],
				[2, 1, 6],
				[3, 4, 0]
			]);
			assert.ok(matrix.equals(same));
		});
		it('considers 2 different matrices not equal', function() {
			const different = new Matrix([
				[1, 0, 6],
				[2, 1, 6],
				[3, 4, 0]
			]);
			assert.ok(!matrix.equals(different));

			const different_rows = new Matrix([
				[1, 0, 5],
				[2, 1, 6]
			]);
			assert.ok(!matrix.equals(different_rows));

			const different_columns = new Matrix([
				[1, 0],
				[2, 1],
				[3, 4]
			]);
			assert.ok(!matrix.equals(different_columns));
		});
	});

	describe('#clone', function() {
		it('clones properly', function() {
			const clone = matrix.clone();
			assert.strictEqual(clone.elements.length, matrix.elements.length);
			assert.ok(clone.equals(matrix));
		});
	});

	describe('#getRowCount', function() {
		it('returns number of rows', function() {
			assert.strictEqual(Matrix.EMPTY.getRowCount(), 0);
			assert.strictEqual(new Matrix([[1]]).getRowCount(), 1);
			assert.strictEqual(matrix.getRowCount(), 3);
			assert.strictEqual(matrix23.getRowCount(), 2);
		});
	});

	describe('#getColumnCount', function() {
		it('returns number of columns', function() {
			assert.strictEqual(Matrix.EMPTY.getRowCount(), 0);
			assert.strictEqual(new Matrix([[1]]).getRowCount(), 1);
			assert.strictEqual(matrix.getColumnCount(), 3);
			assert.strictEqual(matrix23.getColumnCount(), 3);
		});
	});

	describe('#getColumn', function() {
		it('throws an error for negative index', function() {
			assert.throws(() => matrix.getColumn(-1));
		});
		it('throws an error if index is greater than the number of columns', function() {
			assert.throws(() => matrix.getColumn(3));
		});
		it('returns the right vector', function() {
			const vector = matrix.getColumn(0);
			assert.strictEqual(vector.constructor, Vector);
			assert.deepStrictEqual(vector.components, [1, 2, 3]);
		});
	});

	describe('#getElement', function() {
		it('throws an error for negative index', function() {
			assert.throws(() => matrix.getElement(-1, 5));
			assert.throws(() => matrix.getElement(5, -1));
		});
		it('throws an error if indices are greater than the number of rows or columns', function() {
			assert.throws(() => matrix.getElement(3, 0));
			assert.throws(() => matrix.getElement(0, 3));
		});
		it('returns the right element', function() {
			assert.strictEqual(matrix.getElement(0, 0), 1);
			assert.strictEqual(matrix.getElement(0, 2), 5);
			assert.strictEqual(matrix.getElement(2, 0), 3);
			assert.strictEqual(matrix23.getElement(1, 2), 9);
		});
	});

	describe('#flatten', function() {
		it('flattens properly', function() {
			const flatten = [1, 2, 3, 0, 1, 4, 5, 6, 0];
			assert.deepStrictEqual(matrix.flatten(), flatten);
		});
	});

	describe('#isSquare', function() {
		it('works properly', function() {
			assert.ok(Matrix.EMPTY.isSquare());
			assert.ok(new Matrix([[2]]).isSquare());
			assert.ok(matrix.isSquare());
			assert.ok(!matrix23.isSquare());
		});
	});

	describe('#isIdentity', function() {
		it('works properly', function() {
			assert.ok(!Matrix.EMPTY.isIdentity());
			assert.ok(!new Matrix([[0]]).isIdentity());
			assert.ok(new Matrix([[1]]).isIdentity());

			let matrix;

			matrix = new Matrix([
				[1, 0],
				[0, 1]
			]);
			assert.ok(matrix.isIdentity());

			matrix = new Matrix([
				[1, 1],
				[0, 1]
			]);
			assert.ok(!matrix.isIdentity());

			matrix = new Matrix([
				[1, 0],
				[0, 0]
			]);
			assert.ok(!matrix.isIdentity());

			matrix = new Matrix([
				[1, 0, 0],
				[0, 1, 0],
				[0, 0, 1]
			]);
			assert.ok(matrix.isIdentity());

			matrix = new Matrix([
				[1, 0, 0],
				[0, 1, 0],
				[0, 0, 0]
			]);
			assert.ok(!matrix.isIdentity());
		});
	});

	describe('#isOrthogonal', function() {
		it('works properly', function() {
			assert.ok(!Matrix.EMPTY.isOrthogonal());
			assert.ok(new Matrix([[1]]).isOrthogonal());
			assert.ok(new Matrix([[-1]]).isOrthogonal());
			assert.ok(!new Matrix([[0]]).isOrthogonal());
			assert.ok(!new Matrix([[5]]).isOrthogonal());

			let matrix;

			matrix = new Matrix([
				[1, 0],
				[0, 1]
			]);
			assert.ok(matrix.isOrthogonal());

			matrix = new Matrix([
				[1, 0],
				[0, -1]
			]);
			assert.ok(matrix.isOrthogonal());

			matrix = new Matrix([
				[1, 0],
				[0, 0]
			]);
			assert.ok(!matrix.isOrthogonal());

			matrix = new Matrix([
				[0, 1, 0],
				[1, 0, 0],
				[0, 0, 1]
			]);
			assert.ok(matrix.isOrthogonal());

			matrix = new Matrix([
				[1, 0, 0],
				[0, 1, 0],
				[0, 0, 0]
			]);
			assert.ok(!matrix.isOrthogonal());
		});
	});

	describe('#complete', function() {
		it('throws an error for a non-square matrix', function() {
			const matrix = new Matrix([
				[1, 2, 3],
				[4, 5, 6]
			]);
			assert.throws(() => matrix.complete(4));
		});

		it('completes a square matrix with additional rows and columns', function() {
			const matrix = new Matrix([
				[1, 2],
				[3, 4]
			]);
			const expected = new Matrix([
				[1, 2, 0, 0],
				[3, 4, 0, 0],
				[0, 0, 1, 0],
				[0, 0, 0, 1]
			]);
			assert.ok(matrix.complete(4).equals(expected));
		});

		it('returns the same matrix if it already has the desired dimension', function() {
			const matrix = new Matrix([
				[1, 2],
				[3, 4]
			]);
			assert.ok(matrix.complete(2).equals(matrix));
		});
	});

	describe('#scalar', function() {
		it('multiplies by a scalar properly', function() {
			const scalar_multiplied = new Matrix([
				[3, 0, 15],
				[6, 3, 18],
				[9, 12, 0]
			]);
			assert.ok(matrix.scalar(3).equals(scalar_multiplied));
		});
	});

	describe('#round', function() {
		it('rounds to integers by default', function() {
			const matrix = new Matrix([
				[1.7, 2.3],
				[3.8, 4.2]
			]);
			const expected = new Matrix([
				[2, 2],
				[4, 4]
			]);
			assert.ok(matrix.round().equals(expected));
		});
		it('rounds to specified decimal places', function() {
			const matrix = new Matrix([
				[1.234, 2.567],
				[3.891, 4.123]
			]);
			const expected = new Matrix([
				[1.23, 2.57],
				[3.89, 4.12]
			]);
			assert.ok(matrix.round(2).equals(expected));
		});
		it('handles negative numbers correctly', function() {
			const matrix = new Matrix([
				[-1.7, -2.3],
				[-3.8, -4.2]
			]);
			const expected = new Matrix([
				[-2, -2],
				[-4, -4]
			]);
			assert.ok(matrix.round().equals(expected));
		});
		it('handles zero decimal places', function() {
			const matrix = new Matrix([
				[1.5, 2.5],
				[3.5, 4.5]
			]);
			const expected = new Matrix([
				[2, 3],
				[4, 5]
			]);
			assert.ok(matrix.round(0).equals(expected));
		});
		it('works with the empty matrix', function() {
			assert.ok(Matrix.EMPTY.round(2).equals(Matrix.EMPTY));
		});
		it('works with single element matrix', function() {
			const matrix = new Matrix([[3.14159]]);
			const expected = new Matrix([[3.14]]);
			assert.ok(matrix.round(2).equals(expected));
		});
	});

	describe('#multiply', function() {
		it('throws an error if matrix sizes do not match', function() {
			const multiplier = new Matrix([
				[2, 3],
				[4, 5]
			]);
			assert.throws(() => matrix.multiply(multiplier));
		});
		it('multiplies 2 square matrices properly', function() {
			const multiplier = new Matrix([
				[2, 3, 1],
				[0, 4, 5],
				[2, 2, 2]
			]);
			const matrix_multiplied = new Matrix([
				[12, 13, 11],
				[16, 22, 19],
				[6, 25, 23]
			]);
			assert.ok(matrix.multiply(multiplier).equals(matrix_multiplied));
		});
		it('multiplies 2 non square matrices properly', function() {
			const multiplier = new Matrix([
				[1, 2],
				[4, 6],
				[3, 5]
			]);
			const result = matrix23.multiply(multiplier);
			assert.equal(result.getRowCount(), 2);
			assert.equal(result.getColumnCount(), 2);
			assert.ok(result.equals(new Matrix([
				[17, 28],
				[29, 48]
			])));
		});
	});

	describe('#apply', function() {
		it('multiplies by a vector properly', function() {
			const multiplier = new Vector([3, 2, 1]);
			const vector_multiplied = new Vector([8, 14, 17]);
			assert.ok(matrix.apply(multiplier).equals(vector_multiplied));
		});
	});

	describe('#getDeterminant', function() {
		it('calculates the determinant properly', function() {
			assert.strictEqual(Matrix.EMPTY.getDeterminant(), 1);
			assert.strictEqual(new Matrix([[5]]).getDeterminant(), 5);

			let matrix;

			matrix = new Matrix([
				[3, 7],
				[1, -4]
			]);
			assert.strictEqual(matrix.getDeterminant(), -19);

			matrix = new Matrix([
				[1, 0, 5],
				[2, 1, 6],
				[3, 4, 0]
			]);
			assert.strictEqual(matrix.getDeterminant(), 1);
		});
	});

	describe('#inverse', function() {
		it('inverses the empty matrix properly', function() {
			assert.ok(Matrix.EMPTY.inverse().equals(Matrix.EMPTY));
		});
		it('inverses properly', function() {
			let matrix, expected;

			matrix = new Matrix([[4]]);
			expected = new Matrix([[0.25]]);
			assert.ok(matrix.inverse().equals(expected));
			assert.ok(matrix.inverse().inverse().equals(matrix));

			matrix = new Matrix([
				[1, 0, 5],
				[2, 1, 6],
				[3, 4, 0]
			]);
			expected = new Matrix([
				[-24, 20, -5],
				[18, -15, 4],
				[5, -4, 1]
			]);
			assert.ok(matrix.inverse().equals(expected));
			assert.ok(matrix.inverse().inverse().equals(matrix));
		});
		it('does not touch original matrix', function() {
			assert.notStrictEqual(matrix.inverse().inverse(), matrix);
		});
	});

	describe('#transpose', function() {
		it('transposes the empty matrix properly', function() {
			assert.ok(Matrix.EMPTY.transpose().equals(Matrix.EMPTY));
		});
		it('transposes properly', function() {
			let matrix, expected;

			matrix = new Matrix([[4]]);
			assert.ok(matrix.transpose().equals(matrix));
			assert.ok(matrix.transpose().transpose().equals(matrix));

			matrix = new Matrix([
				[1, 2],
				[3, 4],
				[5, 6]
			]);
			expected = new Matrix([
				[1, 3, 5],
				[2, 4, 6]
			]);
			assert.ok(matrix.transpose().equals(expected));
			assert.ok(matrix.transpose().transpose().equals(matrix));

			matrix = new Matrix([
				[1, 0, 5],
				[2, 1, 6],
				[3, 4, 0]
			]);
			expected = new Matrix([
				[1, 2, 3],
				[0, 1, 4],
				[5, 6, 0]
			]);
			assert.ok(matrix.transpose().equals(expected));
			assert.ok(matrix.transpose().transpose().equals(matrix));
		});
		it('does not touch original matrix', function() {
			assert.notStrictEqual(matrix.transpose().transpose(), matrix);
		});
	});

	describe('#Null', function() {
		it('creates the null matrix properly', function() {
			const null0 = new Matrix([[]]);
			assert.deepStrictEqual(Matrix.Null(0), null0);
			const null1 = new Matrix([
				[0]
			]);
			assert.deepStrictEqual(Matrix.Null(1), null1);
			const null3 = new Matrix([
				[0, 0, 0],
				[0, 0, 0],
				[0, 0, 0]
			]);
			assert.deepStrictEqual(Matrix.Null(3), null3);
			const null23 = new Matrix([
				[0, 0, 0],
				[0, 0, 0]
			]);
			assert.deepStrictEqual(Matrix.Null(2, 3), null23);
			assert.deepStrictEqual(null23.getRowCount(), 2);
			assert.deepStrictEqual(null23.getColumnCount(), 3);
		});
	});

	describe('#Identity', function() {
		it('creates the identity matrix properly', function() {
			const identity0 = new Matrix([[]]);
			assert.deepStrictEqual(Matrix.Identity(0), identity0);
			const identity1 = new Matrix([
				[1]
			]);
			assert.deepStrictEqual(Matrix.Identity(1), identity1);
			const identity2 = new Matrix([
				[1, 0],
				[0, 1]
			]);
			assert.deepStrictEqual(Matrix.Identity(2), identity2);
			const identity3 = new Matrix([
				[1, 0, 0],
				[0, 1, 0],
				[0, 0, 1]
			]);
			assert.deepStrictEqual(Matrix.Identity(3), identity3);
		});
	});

	describe('#RotationAxis', function() {
		it('throws when axis is null vector', function() {
			assert.throws(() => Matrix.RotationAxis(Math.PI / 4, Vector.Null(3)));
		});
	});

	describe('#Compose', function() {
		it('does not mutate the provided matrices array', function() {
			const matrix1 = Matrix.Identity(4);
			const matrix2 = Matrix.Translation(2, 2, 2);
			const composition = [matrix1, matrix2];
			const composed = Matrix.Compose(...composition);
			assert.ok(composed.equals(matrix2.multiply(matrix1)));
			assert.strictEqual(composition[0], matrix1);
			assert.strictEqual(composition[1], matrix2);
		});
	});
});
