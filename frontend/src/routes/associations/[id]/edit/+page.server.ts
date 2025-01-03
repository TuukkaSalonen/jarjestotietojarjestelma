import { error } from '@sveltejs/kit'

const realmName = process.env.REALM_NAME || 'jtj_dev_keycloak'
const baseUrl = 'http://backend:3000/api'

type ManagementData = {
	name?: FormDataEntryValue | null
	email?: FormDataEntryValue | null
	role?: FormDataEntryValue | null
}

type AssociationData = {
	name: FormDataEntryValue | null
	description: FormDataEntryValue | null
	address: FormDataEntryValue | null
	email: FormDataEntryValue | null
	website: FormDataEntryValue | null
	management: ManagementData[]
}

/** @type {import('./$types').PageLoad} */
export async function load({ fetch, cookies, params }) {
	const getAssociation = async () => {
		const sessionid = cookies.get('connect.sid')
		try {
			const res = await fetch(`${baseUrl}/${realmName}/associations/${params.id}`, {
				headers: {
					Cookie: `connect.sid=${sessionid}`,
				},
			})

			if (!res.ok) {
				throw error(404, { message: 'Association not found' })
			}
			const data = await res.json()
			return data
		} catch (err) {
			throw error(404, { message: 'Association not found' })
		}
	}

	return {
		association: await getAssociation(),
	}
}

export const actions = {
	default: async ({ request, params, cookies }) => {
		const formData = await request.formData()
		const sessionid = cookies.get('connect.sid')

		const associationData: AssociationData = {
			name: formData.get('name'),
			description: formData.get('description'),
			address: formData.get('address'),
			email: formData.get('email'),
			website: formData.get('website'),
			management: [],
		}

		// Iterate through the management form fields
		formData.forEach(function (value, key) {
			if (key.startsWith('management[')) {
				const match = key.match(/\[([^)]+)\]/)
				const index = match ? parseInt(match[1]) : null
				const prop = key.split('.').pop()

				if (index !== null) {
					if (!isNaN(index) && prop) {
						if (!associationData.management[index]) {
							associationData.management[index] = {}
						}
						;(associationData.management[index] as Record<string, string>)[prop] = value as string
					}
				}
			}
		})

		try {
			const res = await fetch(`${baseUrl}/${realmName}/associations/${params.id}`, {
				method: 'PUT',
				headers: {
					Cookie: `connect.sid=${sessionid}`,
					'Content-Type': 'application/json',
				},
				credentials: 'include',
				body: JSON.stringify(associationData),
			})

			if (res.ok) {
				return { success: true }
			} else if (res.status === 401 || res.status === 403) {
				return { success: false, message: 'Insufficient authorization to edit association' }
			} else {
				const responseJson = await res.json()
				return { success: false, message: responseJson.message }
			}
		} catch (error) {
			let errorMessage
			if (error instanceof Error) {
				errorMessage = error.message
			} else {
				errorMessage = String(error)
			}
			return { success: false, message: errorMessage }
		}
	},
}
