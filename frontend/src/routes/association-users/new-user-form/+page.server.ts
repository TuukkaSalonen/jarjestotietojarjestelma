const realmName = process.env.REALM_NAME || 'jtj_dev_keycloak'

/** @type {import('./$types').Actions} */
export const actions = {
	default: async ({ request }) => {
		const formData = await request.formData()
		const data = {
			username: formData.get('username'),
			email: formData.get('email'),
			firstName: formData.get('firstName'),
			lastName: formData.get('lastName'),
		}

		try {
			const response = await fetch(
				// TODO: Change this to the correct endpoint
				//http://backend:3000/api/${realmName}/users
				``,
				{
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify(data),
				},
			)
			const result = await response.json()
			console.log('Result:', result)
			if (result.message === 'New user created') {
				return { success: true }
			} else {
				return { success: false }
			}
		} catch (error) {
			console.error('Error:', error)
			return { success: false }
		}
	},
}
