/**
 * Centralized string constants for the Chai Square app.
 * All user-facing text should be defined here for easy localization and updates.
 */

export const STRINGS = {
  // App Branding
  app: {
    name: 'Chai Square',
    subtitle: 'ओखळ नांदेडची स्वाद आपुलकीचा...',
    instagram: '@chai_square_777',
    instagramUrl: 'https://instagram.com/chai_square_777',
    version: '1.0.0',
    developer: 'Chai Square',
  },

  // Navigation
  navigation: {
    home: 'Home',
    stock: 'Stock',
    history: 'History',
    settings: 'Settings',
    backup: 'Backup & Restore',
    addStock: 'Add Stock',
    editStock: 'Edit Stock',
    stockHistory: 'Stock History',
  },

  // Home Screen
  home: {
    welcome: 'Welcome to',
    totalItems: 'Total Items',
    lowStock: 'Low Stock',
    recentActivity: 'Recent Activity',
    quickActions: 'Quick Actions',
    viewAll: 'View All',
    noActivity: 'No recent activity',
  },

  // Stock Management
  stock: {
    // List
    title: 'Stock Management',
    searchPlaceholder: 'Search items...',
    allCategories: 'All Categories',
    noItems: 'No stock items found',
    noItemsDescription: 'Add your first stock item to get started',
    addFirst: 'Add Stock Item',

    // Form
    addItem: 'Add Stock Item',
    editItem: 'Edit Stock Item',
    itemName: 'Item Name',
    itemNamePlaceholder: 'Enter item name',
    category: 'Category',
    selectCategory: 'Select category',
    unit: 'Unit',
    selectUnit: 'Select unit',
    currentQuantity: 'Current Quantity',
    quantityPlaceholder: 'Enter quantity',
    minStockLevel: 'Minimum Stock Level',
    minStockPlaceholder: 'Alert when below this',
    save: 'Save',
    update: 'Update',
    delete: 'Delete',
    cancel: 'Cancel',

    // Actions
    increaseStock: 'Increase Stock',
    decreaseStock: 'Decrease Stock',
    quantity: 'Quantity',
    notes: 'Notes (Optional)',
    notesPlaceholder: 'Add a note...',
    confirm: 'Confirm',

    // History
    historyTitle: 'Stock History',
    stockIn: 'Stock In',
    stockOut: 'Stock Out',
    noHistory: 'No history available',
    noHistoryDescription: 'Stock changes will appear here',

    // Alerts
    lowStockAlert: 'Low Stock Alert',
    lowStockMessage: 'This item is below minimum stock level',
    outOfStock: 'Out of Stock',

    // Delete confirmation
    deleteTitle: 'Delete Item',
    deleteMessage: 'Are you sure you want to delete this item? This action cannot be undone.',
    deleteConfirm: 'Delete',
  },

  // Categories
  categories: {
    tea: 'Tea & Coffee',
    dairy: 'Dairy',
    snacks: 'Snacks',
    beverages: 'Beverages',
    sweeteners: 'Sweeteners',
    spices: 'Spices',
    disposables: 'Disposables',
    other: 'Other',
  },

  // Units
  units: {
    kg: 'Kilogram (kg)',
    gm: 'Gram (gm)',
    ltr: 'Litre (ltr)',
    ml: 'Millilitre (ml)',
    pcs: 'Pieces (pcs)',
    box: 'Box',
    pack: 'Pack',
  },

  // Settings
  settings: {
    title: 'Settings',
    appearance: 'Appearance',
    theme: 'Theme',
    lightMode: 'Light',
    darkMode: 'Dark',
    systemMode: 'System',
    data: 'Data',
    backupRestore: 'Backup & Restore',
    backupDescription: 'Export or import your data',
    about: 'About',
    appInfo: 'App Information',
    followUs: 'Follow Us',
    instagram: 'Instagram',
  },

  // Backup & Restore
  backup: {
    title: 'Backup & Restore',
    export: 'Export Backup',
    exportDescription: 'Save all your data to a file',
    import: 'Restore Backup',
    importDescription: 'Restore data from a backup file',
    lastBackup: 'Last backup',
    never: 'Never',
    exporting: 'Creating backup...',
    importing: 'Restoring data...',
    exportSuccess: 'Backup created successfully',
    importSuccess: 'Data restored successfully',
    importWarning: 'Warning',
    importWarningMessage: 'This will replace all existing data. Are you sure you want to continue?',
    proceed: 'Proceed',
  },

  // Common
  common: {
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    retry: 'Retry',
    close: 'Close',
    yes: 'Yes',
    no: 'No',
    ok: 'OK',
    done: 'Done',
    add: 'Add',
    edit: 'Edit',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    search: 'Search',
    filter: 'Filter',
    sort: 'Sort',
    refresh: 'Refresh',
    noData: 'No data available',
  },

  // Errors
  errors: {
    required: 'This field is required',
    invalidNumber: 'Please enter a valid number',
    minValue: 'Value must be greater than 0',
    networkError: 'Network error occurred',
    unknownError: 'An unknown error occurred',
    backupFailed: 'Failed to create backup',
    restoreFailed: 'Failed to restore data',
    invalidFile: 'Invalid backup file',
    databaseError: 'Database error occurred',
  },

  // Date formats
  dateFormats: {
    time: 'HH:mm',
    date: 'DD MMM YYYY',
    dateTime: 'DD MMM YYYY, HH:mm',
    relative: {
      now: 'Just now',
      minute: 'min ago',
      minutes: 'mins ago',
      hour: 'hour ago',
      hours: 'hours ago',
      today: 'Today',
      yesterday: 'Yesterday',
    },
  },
} as const;

export type StringsType = typeof STRINGS;
