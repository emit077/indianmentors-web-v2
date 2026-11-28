const pageConfig = {
  pageHeaderConfig: {
    pageTitle: 'Create plan',
    pageDescription:
      'Set a city once, then add a board row for home and online hourly rates. Plan rates are calculated by the draft plan API.',
    showBackButton: true,
    breadcrumbs: [
      { title: 'Home', disabled: false, to: { name: 'Default' } },
      { title: 'Subscription', disabled: false, to: { name: 'StudentBrowseSubscription' } },
      { title: 'Create plan', disabled: true }
    ]
  }
};

export default pageConfig;
