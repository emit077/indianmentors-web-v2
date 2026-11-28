const pageConfig = {
  pageHeaderConfig: {
    pageTitle: 'Edit plan',
    pageDescription: 'Update pricing, schedule, and location for this subscription plan.',
    showBackButton: true,
    breadcrumbs: [
      { title: 'Home', disabled: false, to: { name: 'Default' } },
      { title: 'Subscription', disabled: false, to: { name: 'SubscriptionPlanList' } },
      { title: 'Edit plan', disabled: true }
    ]
  }
};

export default pageConfig;
