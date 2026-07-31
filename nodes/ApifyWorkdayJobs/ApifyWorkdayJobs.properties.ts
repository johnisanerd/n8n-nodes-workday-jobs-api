import { IExecuteFunctions, INodeProperties } from 'n8n-workflow';

/**
 * Build the Apify Actor input from node parameters.
 * Only the real Actor inputs are sent; the Output / Fields parameters shape the
 * data we return, they are not part of the Actor input.
 */
export function buildActorInput(
	context: IExecuteFunctions,
	itemIndex: number,
	defaultInput: Record<string, any>,
): Record<string, any> {
	const input: Record<string, any> = { ...defaultInput };

	const careersUrls = (context.getNodeParameter('careersUrls', itemIndex, []) as string[]) ?? [];
	const searchText = (context.getNodeParameter('searchText', itemIndex, '') as string).trim();
	const includeDetails = context.getNodeParameter('includeDetails', itemIndex, true) as boolean;
	const descriptionFormat = context.getNodeParameter(
		'descriptionFormat',
		itemIndex,
		'text',
	) as string;
	const postedAfter = (context.getNodeParameter('postedAfter', itemIndex, '') as string).trim();

	const cleanedUrls = careersUrls.map((u) => (u ?? '').trim()).filter((u) => u.length > 0);
	input.startUrls = cleanedUrls.map((url) => ({ url }));

	if (searchText) input.searchText = searchText;
	input.includeDetails = includeDetails;
	if (descriptionFormat) input.descriptionFormat = descriptionFormat;
	if (postedAfter) input.postedAfter = postedAfter;

	// The node parameter is named maxResults; the Actor's real key is maxJobsPerSite.
	input.maxJobsPerSite = context.getNodeParameter('maxResults', itemIndex, 25);

	return input;
}

const resourceProperties: INodeProperties[] = [
	{
		displayName: 'Resource',
		name: 'resource',
		type: 'options',
		noDataExpression: true,
		options: [
			{
				name: 'Job',
				value: 'job',
			},
		],
		default: 'job',
	},
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['job'],
			},
		},
		options: [
			{
				name: 'Get',
				value: 'get',
				action: 'Get jobs from a careers site',
				description: 'Get every live job posting from one or more careers sites, one item per job',
			},
		],
		default: 'get',
	},
];

const actorProperties: INodeProperties[] = [
	{
		displayName: 'Careers Site URLs',
		name: 'careersUrls',
		type: 'string',
		required: true,
		typeOptions: { multipleValues: true, multipleValueButtonText: 'Add URL' },
		default: [],
		placeholder: 'https://nvidia.wd5.myworkdayjobs.com/NVIDIAExternalCareerSite',
		description:
			'One or more Workday careers site URLs. Both myworkdayjobs.com and myworkdaysite.com forms work, with or without locale segments.',
		displayOptions: { show: { resource: ['job'], operation: ['get'] } },
	},
	{
		displayName: 'Search Keywords',
		name: 'searchText',
		type: 'string',
		default: '',
		placeholder: 'e.g. engineer',
		description:
			'Optional keyword query, same behavior as the search box on the careers page. Leave empty to return every job.',
		displayOptions: { show: { resource: ['job'], operation: ['get'] } },
	},
	{
		displayName: 'Max Jobs per Site',
		name: 'maxResults',
		type: 'number',
		default: 25,
		typeOptions: { minValue: 0, maxValue: 5000 },
		description:
			'Maximum number of jobs to return for each careers site. Bounds cost. Set to 0 to fetch every job on the site.',
		displayOptions: { show: { resource: ['job'], operation: ['get'] } },
	},
	{
		displayName: 'Fetch Full Details',
		name: 'includeDetails',
		type: 'boolean',
		default: true,
		description:
			'Whether to open each job for the full description, exact posted date, pay range, and apply URL. Turn off for a fast list-only mode.',
		displayOptions: { show: { resource: ['job'], operation: ['get'] } },
	},
	{
		displayName: 'Description Format',
		name: 'descriptionFormat',
		type: 'options',
		options: [
			{ name: 'Both', value: 'both' },
			{ name: 'HTML Only', value: 'html' },
			{ name: 'Text Only', value: 'text' },
		],
		default: 'text',
		description: 'Format of the job description fields when full details are fetched',
		displayOptions: { show: { resource: ['job'], operation: ['get'], includeDetails: [true] } },
	},
	{
		displayName: 'Posted After',
		name: 'postedAfter',
		type: 'string',
		default: '',
		placeholder: 'e.g. 2026-07-01',
		description:
			'Optional ISO date filter. Only jobs posted on or after this date are returned. Needs Fetch Full Details.',
		displayOptions: { show: { resource: ['job'], operation: ['get'], includeDetails: [true] } },
	},
];

const outputProperties: INodeProperties[] = [
	{
		displayName: 'Output',
		name: 'output',
		type: 'options',
		noDataExpression: true,
		displayOptions: { show: { resource: ['job'], operation: ['get'] } },
		options: [
			{
				name: 'Raw',
				value: 'raw',
				description: 'Return every field the API produces for each job',
			},
			{
				name: 'Selected Fields',
				value: 'selected',
				description: 'Choose exactly which fields to return',
			},
			{
				name: 'Simplified',
				value: 'simplified',
				description: 'Return a compact set of the most useful job fields',
			},
		],
		default: 'simplified',
		description: 'How much data to return for each job',
	},
	{
		displayName: 'Fields to Include',
		name: 'fields',
		type: 'multiOptions',
		displayOptions: {
			show: { resource: ['job'], operation: ['get'], output: ['selected'] },
		},
		options: [
			{ name: 'Additional Locations', value: 'additionalLocations' },
			{ name: 'Apply URL', value: 'applyUrl' },
			{ name: 'Can Apply', value: 'canApply' },
			{ name: 'Company', value: 'company' },
			{ name: 'Country', value: 'country' },
			{ name: 'Country Code', value: 'countryCode' },
			{ name: 'Description HTML', value: 'descriptionHtml' },
			{ name: 'Description Text', value: 'descriptionText' },
			{ name: 'End Date', value: 'endDate' },
			{ name: 'Error Message', value: 'errorMessage' },
			{ name: 'External Path', value: 'externalPath' },
			{ name: 'Job Posting ID', value: 'jobPostingId' },
			{ name: 'Job URL', value: 'url' },
			{ name: 'Locations Text', value: 'locationsText' },
			{ name: 'Posted Date', value: 'postedDate' },
			{ name: 'Posted On', value: 'postedOn' },
			{ name: 'Primary Location', value: 'primaryLocation' },
			{ name: 'Remote Type', value: 'remoteType' },
			{ name: 'Requisition ID', value: 'jobReqId' },
			{ name: 'Result Type', value: 'resultType' },
			{ name: 'Salary Currency', value: 'salaryCurrency' },
			{ name: 'Salary Max', value: 'salaryMax' },
			{ name: 'Salary Min', value: 'salaryMin' },
			{ name: 'Salary Text', value: 'salaryText' },
			{ name: 'Scraped At', value: 'scrapedAt' },
			{ name: 'Site ID', value: 'siteId' },
			{ name: 'Source URL', value: 'sourceUrl' },
			{ name: 'Tenant', value: 'tenant' },
			{ name: 'Time Left to Apply', value: 'timeLeftToApply' },
			{ name: 'Time Type', value: 'timeType' },
			{ name: 'Title', value: 'title' },
			{ name: 'Total Jobs on Site', value: 'totalJobsOnSite' },
			{ name: 'Workday Internal ID', value: 'workdayInternalId' },
		],
		default: ['title', 'company', 'locationsText', 'salaryText', 'url'],
		description: 'Which fields to return when Output is set to Selected Fields',
	},
];

const authenticationProperties: INodeProperties[] = [
	{
		displayName: 'Authentication',
		name: 'authentication',
		type: 'options',
		options: [
			{
				name: 'API Key',
				value: 'apifyApi',
			},
			{
				name: 'OAuth2',
				value: 'apifyOAuth2Api',
			},
		],
		default: 'apifyApi',
		description: 'Choose which authentication method to use',
	},
];

export const properties: INodeProperties[] = [
	...resourceProperties,
	...actorProperties,
	...outputProperties,
	...authenticationProperties,
];
