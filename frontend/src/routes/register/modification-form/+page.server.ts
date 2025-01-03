const realmName = process.env.REALM_NAME || 'jtj_dev_keycloak'

/** @type {import('./$types').Actions} */
export const actions = {
	default: async ({ request }) => {
		const formData = await request.formData()
		const association_id = formData.get('association_id')
		const data = {
			association_name: formData.get('association_name'),
			association_website_url: formData.get('association_website_url'),
			contact_person: formData.get('contact_person'),
			email: formData.get('email'),
			information: formData.get('information'),
		}

		try {
			const response = await fetch(
				`http://backend:3000/api/${realmName}/applications/registration/${association_id}`,
				{
					method: 'PUT',
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify(data),
				},
			)
			console.log('Response success:', response.ok)
			if (response.ok) {
				return { success: true }
			} else {
				const result = await response.json()
				return { success: false, message: result.message }
			}
		} catch (error) {
			console.error('Error:', error)
			return { success: false }
		}
	},
}
