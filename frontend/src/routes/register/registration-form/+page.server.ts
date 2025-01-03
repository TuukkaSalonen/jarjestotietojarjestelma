const realmName = process.env.REALM_NAME || 'jtj_dev_keycloak'

/** @type {import('./$types').Actions} */
export const actions = {
	default: async ({ request }) => {
		const formData = await request.formData()
		const data = {
			association_name: formData.get('association_name'),
			association_website_url: formData.get('association_website_url'),
			contact_person: formData.get('contact_person'),
			email: formData.get('email'),
			information: formData.get('information'),
		}

		try {
			const response = await fetch(
				`http://backend:3000/api/${realmName}/applications/registration`,
				{
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
					},
					body: JSON.stringify(data),
				},
			)
			console.log('Response:', response)
			if (response.status === 204) {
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
