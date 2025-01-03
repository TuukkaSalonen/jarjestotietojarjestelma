import { describe, expect, it } from 'vitest'

describe('Example', () => {
	it('should pass when expected', () => {
		expect(true).true
	})

	it('should test equality', () => {
		const a = 5
		const b = 5

		expect(a).equal(b)
	})

	it('should test inequality', () => {
		const a = 5
		const b = 10

		expect(a).not.equal(b)
	})

	it('should test if an array contains an item', () => {
		const fruits = ['apple', 'banana', 'cherry']

		expect(fruits).contain('banana')
	})

	it('should test if a string includes a substring', () => {
		const message = 'Hello, World!'

		expect(message).include('World')
	})

	it('should test if a function throws an error', () => {
		function divide(a, b) {
			if (b === 0) {
				throw new Error('Division by zero')
			}
			return a / b
		}

		expect(() => divide(5, 0)).throw('Division by zero')
	})

	it('should test async code', async () => {
		function fetchData() {
			return new Promise((resolve) => {
				setTimeout(() => {
					resolve('Data received')
				}, 1000)
			})
		}

		const result = await fetchData()

		expect(result).equal('Data received')
	})
})
