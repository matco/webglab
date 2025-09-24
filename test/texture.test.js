/*eslint-env mocha*/

import * as assert from 'assert';
import {RawTexture} from '../texture.js';

describe('Texture', function() {
	describe('#isSmallerThan', function() {
		it('works as expected', function() {
			const texture = new RawTexture(new Uint8Array([0, 0, 0, 0]), 2, 4);
			assert.ok(texture.isSmallerThan(5));
			assert.ok(!texture.isSmallerThan(4));
		});
	});
});
