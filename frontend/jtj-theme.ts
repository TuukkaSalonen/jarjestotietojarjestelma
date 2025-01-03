import type { CustomThemeConfig } from '@skeletonlabs/tw-plugin'

export const jtjTheme: CustomThemeConfig = {
	name: 'jtj-theme',
	properties: {
		// =~= Theme Properties =~=
		'--theme-font-family-base': `system-ui`,
		'--theme-font-family-heading': `system-ui`,
		'--theme-font-color-base': '0 0 0',
		'--theme-font-color-dark': '255 255 255',
		'--theme-rounded-base': '9999px',
		'--theme-rounded-container': '8px',
		'--theme-border-base': '1px',
		// =~= Theme On-X Colors =~=
		'--on-primary': '255 255 255',
		'--on-secondary': '0 0 0',
		'--on-tertiary': '0 0 0',
		'--on-success': '0 0 0',
		'--on-warning': '0 0 0',
		'--on-error': '255 255 255',
		'--on-surface': '0 0 0',
		// =~= Theme Colors  =~=
		// primary | #31527e
		'--color-primary-50': '224 229 236', // #e0e5ec
		'--color-primary-100': '214 220 229', // #d6dce5
		'--color-primary-200': '204 212 223', // #ccd4df
		'--color-primary-300': '173 186 203', // #adbacb
		'--color-primary-400': '111 134 165', // #6f86a5
		'--color-primary-500': '49 82 126', // #31527e
		'--color-primary-600': '44 74 113', // #2c4a71
		'--color-primary-700': '37 62 95', // #253e5f
		'--color-primary-800': '29 49 76', // #1d314c
		'--color-primary-900': '24 40 62', // #18283e
		// secondary | #72b2cb
		'--color-secondary-50': '234 243 247', // #eaf3f7
		'--color-secondary-100': '227 240 245', // #e3f0f5
		'--color-secondary-200': '220 236 242', // #dcecf2
		'--color-secondary-300': '199 224 234', // #c7e0ea
		'--color-secondary-400': '156 201 219', // #9cc9db
		'--color-secondary-500': '114 178 203', // #72b2cb
		'--color-secondary-600': '103 160 183', // #67a0b7
		'--color-secondary-700': '86 134 152', // #568698
		'--color-secondary-800': '68 107 122', // #446b7a
		'--color-secondary-900': '56 87 99', // #385763
		// tertiary | #ffffff
		'--color-tertiary-50': '255 255 255', // #ffffff
		'--color-tertiary-100': '255 255 255', // #ffffff
		'--color-tertiary-200': '255 255 255', // #ffffff
		'--color-tertiary-300': '255 255 255', // #ffffff
		'--color-tertiary-400': '255 255 255', // #ffffff
		'--color-tertiary-500': '255 255 255', // #ffffff
		'--color-tertiary-600': '230 230 230', // #e6e6e6
		'--color-tertiary-700': '191 191 191', // #bfbfbf
		'--color-tertiary-800': '153 153 153', // #999999
		'--color-tertiary-900': '125 125 125', // #7d7d7d
		// success | #92ca89
		'--color-success-50': '239 247 237', // #eff7ed
		'--color-success-100': '233 244 231', // #e9f4e7
		'--color-success-200': '228 242 226', // #e4f2e2
		'--color-success-300': '211 234 208', // #d3ead0
		'--color-success-400': '179 218 172', // #b3daac
		'--color-success-500': '146 202 137', // #92ca89
		'--color-success-600': '131 182 123', // #83b67b
		'--color-success-700': '110 152 103', // #6e9867
		'--color-success-800': '88 121 82', // #587952
		'--color-success-900': '72 99 67', // #486343
		// warning | #e1c554
		'--color-warning-50': '251 246 229', // #fbf6e5
		'--color-warning-100': '249 243 221', // #f9f3dd
		'--color-warning-200': '248 241 212', // #f8f1d4
		'--color-warning-300': '243 232 187', // #f3e8bb
		'--color-warning-400': '234 214 135', // #ead687
		'--color-warning-500': '225 197 84', // #e1c554
		'--color-warning-600': '203 177 76', // #cbb14c
		'--color-warning-700': '169 148 63', // #a9943f
		'--color-warning-800': '135 118 50', // #877632
		'--color-warning-900': '110 97 41', // #6e6129
		// error | #b44c43
		'--color-error-50': '244 228 227', // #f4e4e3
		'--color-error-100': '240 219 217', // #f0dbd9
		'--color-error-200': '236 210 208', // #ecd2d0
		'--color-error-300': '225 183 180', // #e1b7b4
		'--color-error-400': '203 130 123', // #cb827b
		'--color-error-500': '180 76 67', // #b44c43
		'--color-error-600': '162 68 60', // #a2443c
		'--color-error-700': '135 57 50', // #873932
		'--color-error-800': '108 46 40', // #6c2e28
		'--color-error-900': '88 37 33', // #582521
		// surface | #b3c1d3
		'--color-surface-50': '244 246 248', // #f4f6f8
		'--color-surface-100': '240 243 246', // #f0f3f6
		'--color-surface-200': '236 240 244', // #ecf0f4
		'--color-surface-300': '225 230 237', // #e1e6ed
		'--color-surface-400': '202 212 224', // #cad4e0
		'--color-surface-500': '179 193 211', // #b3c1d3
		'--color-surface-600': '161 174 190', // #a1aebe
		'--color-surface-700': '134 145 158', // #86919e
		'--color-surface-800': '107 116 127', // #6b747f
		'--color-surface-900': '88 95 103', // #585f67
	},
}
