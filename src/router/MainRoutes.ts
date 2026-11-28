const MainRoutes = {
  path: '/main',
  meta: {
    requiresAuth: true
  },
  redirect: '/main',
  component: () => import('@/layouts/admin/AdminLayout.vue'),
  children: [
    {
      name: '',
      path: '/',
      component: () => import('@/views/dashboards/default/DefaultDashboard.vue')
    },
    {
      name: 'Default',
      path: '/dashboard',
      component: () => import('@/views/dashboards/default/DefaultDashboard.vue')
    },
    {
      name: 'Starter',
      path: '/starter',
      component: () => import('@/views/StarterPage.vue')
    },
    {
      name: 'Typography',
      path: '/utils/typography',
      component: () => import('@/views/utilities/typography/TypographyPage.vue')
    },
    {
      name: 'Colors',
      path: '/utils/colors',
      component: () => import('@/views/utilities/colors/ColorPage.vue')
    },
    {
      name: 'Shadows',
      path: '/utils/shadows',
      component: () => import('@/views/utilities/shadows/ShadowPage.vue')
    },
    {
      name: 'Icons',
      path: '/utils/icons',
      component: () => import('@/views/utilities/icons/IconsPage.vue')
    },
    {
      name: 'StudentList',
      path: '/students/',
      component: () => import('@/views/student/StudentList.vue')
    },
    {
      path: '/leads',
      component: () => import('@/views/lead/LeadLayout.vue'),
      redirect: '/leads/students',
      children: [
        {
          name: 'StudentLead',
          path: 'students',
          meta: { embedded: true },
          component: () => import('@/views/student/StudentList.vue')
        },
        {
          name: 'TutorLead',
          path: 'tutors',
          meta: { embedded: true },
          component: () => import('@/views/mentor/MentorList.vue')
        },
        {
          name: 'UnidentifiedLead',
          path: 'unidentified',
          meta: { embedded: true },
          component: () => import('@/views/lead/UnidentifiedLead.vue')
        }
      ]
    },
    {
      name: 'StudentProfile',
      path: '/students/profile/:id',
      component: () => import('@/views/student/StudentProfile.vue')
    },
    {
      name: 'SessionList',
      path: '/sessions/list',
      component: () => import('@/views/session/SessionList.vue')
    },
    {
      name: 'MentorList',
      path: '/dashboard/mentors',
      component: () => import('@/views/mentor/MentorList.vue')
    },
    {
      name: 'MentorProfile',
      path: '/mentor/profile/:id',
      component: () => import('@/views/mentor/MentorProfile.vue')
    },
    {
      name: 'BrowseTutors',
      path: '/browse/tutors',
      component: () => import('@/views/browse/Browse.vue')
    },
    {
      name: 'BrowseTutorsProfile',
      path: '/browse/tutors/profile/:id',
      component: () => import('@/views/browse/Profile.vue')
    },
    {
      name: 'SubscriptionPlanList',
      path: '/subscription/plans',
      component: () => import('@/views/subscription/SubscriptionPlanList.vue')
    },
    {
      name: 'StudentBrowseSubscription',
      path: '/subscription/browse',
      component: () => import('@/views/subscription/StudentBrowseSubscription.vue')
    },
    {
      name: 'CreateSubscriptionPlan',
      path: '/subscription/create',
      component: () => import('@/views/subscription/CreateSubscriptionPlan.vue')
    },
    {
      name: 'EditSubscriptionPlan',
      path: '/subscription/plans/:id/edit',
      component: () => import('@/views/subscription/EditSubscriptionPlan.vue')
    },
    {
      name: 'SubscriptionQuotes',
      path: '/subscription/quotes',
      component: () => import('@/views/subscription/SubscriptionQuotes.vue')
    },
    {
      name: 'CounsellingList',
      path: '/counsellings',
      meta: { section: 'counsellings' },
      component: () => import('@/views/workspace/SectionListPage.vue')
    },
    {
      name: 'BatchList',
      path: '/batches',
      meta: { section: 'batches' },
      component: () => import('@/views/workspace/SectionListPage.vue')
    },
    {
      name: 'DemoList',
      path: '/demos',
      meta: { section: 'demos' },
      component: () => import('@/views/workspace/SectionListPage.vue')
    },
    {
      name: 'VirtualInteractionList',
      path: '/virtual-interactions',
      meta: { section: 'virtual-interactions' },
      component: () => import('@/views/workspace/SectionListPage.vue')
    },
    {
      name: 'InterviewList',
      path: '/interviews',
      meta: { section: 'interviews' },
      component: () => import('@/views/workspace/SectionListPage.vue')
    },
    {
      name: 'PaymentTransactions',
      path: '/dashboard/payments/transactions',
      component: () => import('@/views/payment/PaymentList.vue')
    },
    {
      name: 'PaymentScheduled',
      path: '/dashboard/payments/scheduled',
      component: () => import('@/views/payment/ScheduledPaymentList.vue')
    },
    {
      name: 'PayoutList',
      path: '/dashboard/payouts',
      component: () => import('@/views/payout/PayoutList.vue')
    },
    {
      name: 'CounsellorDetails',
      path: '/dashboard/counsellors/details',
      component: () => import('@/views/counsellor/CounsellorDetails.vue')
    },
    {
      name: 'Coins',
      path: '/coins',
      component: () => import('@/views/coins/CoinsPage.vue')
    },
    {
      name: 'Chat',
      path: '/chat',
      component: () => import('@/views/chat/ChatView.vue')
    }
  ]
};

export default MainRoutes;
