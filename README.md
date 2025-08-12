# LWC OSS with JSForce-Driven Salesforce Integration & Metadata Rendering

A Lightning Web Components OSS framework that enables seamless integration with Salesforce using JSForce and provides metadata-driven rendering for dynamic forms, tables, and UI layouts.

## 🎯 Key Features

- **Component Compatibility**: Directly copy `.html` and `.js` LWC files from Salesforce to OSS without HTML syntax changes
- **Base Component Library**: OSS clones of core `<lightning-*>` components with full SLDS styling
- **JSForce Backend**: All CRUD and query operations through JSForce only (no Apex required)
- **Metadata-Driven Rendering**: Generate UI from JSON configuration schemas
- **SLDS Styling**: Match Salesforce Lightning Experience look & feel
- **Dynamic Forms & Tables**: Build complex UIs from JSON metadata

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- Salesforce org with API access
- Username, password, and security token

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd lwc-oss-salesforce

# Install dependencies
npm install

# Start development server
npm run dev
```

### Salesforce Connection

1. Navigate to the demo page
2. Enter your Salesforce credentials:
    - Username (email)
    - Password
    - Security Token
3. Click "Connect to Salesforce"

## 📋 Architecture Overview

```
├── src/modules/
│   ├── services/
│   │   └── salesforceApi.js          # JSForce integration layer
│   ├── metadata/
│   │   └── schemas.js                # JSON schema definitions
│   ├── lightning/
│   │   ├── button/                   # OSS lightning-button clone
│   │   ├── input/                    # OSS lightning-input clone
│   │   └── datatable/                # OSS lightning-datatable clone
│   └── recipe/
│       ├── dynamicForm/              # Metadata-driven form renderer
│       ├── dynamicTable/             # Metadata-driven table renderer
│       └── salesforceDemo/           # Complete demo application
```

## 🔧 Core Components

### JSForce API Layer (`services/salesforceApi.js`)

```javascript
import {
    login,
    queryRecords,
    createRecord,
    updateRecord,
    deleteRecord
} from 'services/salesforceApi';

// Connect to Salesforce
await login(username, password, token);

// Query records
const result = await queryRecords('SELECT Id, Name FROM Account LIMIT 10');

// Create record
const account = await createRecord('Account', { Name: 'Test Account' });

// Update record
await updateRecord('Account', accountId, { Name: 'Updated Account' });

// Delete record
await deleteRecord('Account', accountId);
```

### Lightning Component Clones

#### `<lightning-button>`

```html
<lightning-button
    label="Save"
    variant="brand"
    disabled="{isLoading}"
    onclick="{handleSave}"
>
</lightning-button>
```

**Supported Attributes:**

- `label`, `variant`, `type`, `disabled`
- `icon-name`, `icon-position`, `size`, `stretch`
- All standard button events

#### `<lightning-input>`

```html
<lightning-input
    label="Account Name"
    name="accountName"
    type="text"
    value="{accountName}"
    required
    onchange="{handleChange}"
>
</lightning-input>
```

**Supported Types:**

- `text`, `email`, `tel`, `url`, `password`, `search`
- `number`, `date`, `datetime-local`, `time`, `color`
- `textarea`, `checkbox`, `file`

#### `<lightning-datatable>`

```html
<lightning-datatable
    columns="{columns}"
    data="{records}"
    key-field="Id"
    enable-row-selection
    onrowaction="{handleRowAction}"
>
</lightning-datatable>
```

## 📊 Metadata-Driven Rendering

### Dynamic Form Schema

```javascript
const accountFormSchema = {
    type: 'form',
    objectApiName: 'Account',
    title: 'Create New Account',
    sections: [
        {
            label: 'Account Information',
            fields: [
                {
                    apiName: 'Name',
                    label: 'Account Name',
                    type: 'text',
                    required: true,
                    placeholder: 'Enter account name'
                },
                {
                    apiName: 'Industry',
                    label: 'Industry',
                    type: 'picklist',
                    options: [
                        { label: 'Banking', value: 'Banking' },
                        { label: 'Technology', value: 'Technology' }
                    ]
                }
            ]
        }
    ],
    actions: [
        { label: 'Save', variant: 'brand', action: 'saveRecord' },
        { label: 'Cancel', variant: 'neutral', action: 'cancel' }
    ]
};
```

### Dynamic Table Schema

```javascript
const contactTableSchema = {
    type: 'table',
    objectApiName: 'Contact',
    title: 'Contact List',
    columns: [
        {
            label: 'First Name',
            fieldName: 'FirstName',
            type: 'text',
            sortable: true
        },
        {
            label: 'Last Name',
            fieldName: 'LastName',
            type: 'text',
            sortable: true
        },
        { label: 'Email', fieldName: 'Email', type: 'email', sortable: true },
        {
            type: 'action',
            typeAttributes: {
                rowActions: [
                    { label: 'View', name: 'view' },
                    { label: 'Edit', name: 'edit' },
                    { label: 'Delete', name: 'delete' }
                ]
            }
        }
    ],
    actions: [
        { label: 'New Contact', variant: 'brand', action: 'createContact' }
    ]
};
```

### Using Dynamic Renderers

#### Dynamic Form

```html
<template>
    <recipe-dynamic-form
        metadata-config="{formSchema}"
        mode="create"
        onaction="{handleFormAction}"
        onsave="{handleFormSave}"
    >
    </recipe-dynamic-form>
</template>
```

```javascript
import { accountFormSchema } from 'metadata/schemas';

export default class MyComponent extends LightningElement {
    formSchema = accountFormSchema;

    handleFormSave(event) {
        const { recordId, formData } = event.detail;
        console.log('Record saved:', recordId, formData);
    }
}
```

#### Dynamic Table

```html
<template>
    <recipe-dynamic-table
        metadata-config="{tableSchema}"
        auto-load
        oncreaterecord="{handleCreateRecord}"
        onrowaction="{handleRowAction}"
    >
    </recipe-dynamic-table>
</template>
```

```javascript
import { contactTableSchema } from 'metadata/schemas';

export default class MyComponent extends LightningElement {
    tableSchema = contactTableSchema;

    handleRowAction(event) {
        const { action, row } = event.detail;
        console.log('Row action:', action, row);
    }
}
```

## 🎨 Styling & SLDS

The framework includes Salesforce Lightning Design System (SLDS) for authentic Lightning Experience styling:

```html
<!-- Automatically included in layouts/index.html -->
<link
    rel="stylesheet"
    href="/node_modules/@salesforce-ux/design-system/assets/styles/salesforce-lightning-design-system.min.css"
/>
```

All components use SLDS classes for consistent styling:

- Form layouts with `slds-form` and `slds-form-element`
- Tables with `slds-table` and proper accessibility
- Cards with `slds-card` structure
- Buttons with `slds-button` variants

## 🔍 Complete Example

```html
<!-- accountManager.html -->
<template>
    <div class="slds-grid slds-wrap slds-gutters">
        <!-- Form Section -->
        <div class="slds-col slds-size_1-of-1 slds-medium-size_1-of-2">
            <recipe-dynamic-form
                metadata-config="{accountFormConfig}"
                mode="{formMode}"
                record-id="{selectedRecordId}"
                onaction="{handleFormAction}"
                onsave="{handleFormSave}"
            >
            </recipe-dynamic-form>
        </div>

        <!-- Table Section -->
        <div class="slds-col slds-size_1-of-1 slds-medium-size_1-of-2">
            <recipe-dynamic-table
                metadata-config="{accountTableConfig}"
                auto-load
                oncreaterecord="{handleCreateRecord}"
                oneditrecord="{handleEditRecord}"
                onrowaction="{handleRowAction}"
            >
            </recipe-dynamic-table>
        </div>
    </div>
</template>
```

```javascript
// accountManager.js
import { LightningElement, track } from 'lwc';
import { createRecord, updateRecord } from 'services/salesforceApi';

export default class AccountManager extends LightningElement {
    @track formMode = 'create';
    @track selectedRecordId = '';

    accountFormConfig = {
        type: 'form',
        objectApiName: 'Account',
        title: 'Account Form',
        sections: [
            {
                label: 'Account Information',
                fields: [
                    {
                        apiName: 'Name',
                        label: 'Account Name',
                        type: 'text',
                        required: true
                    },
                    { apiName: 'Phone', label: 'Phone', type: 'tel' },
                    { apiName: 'Website', label: 'Website', type: 'url' }
                ]
            }
        ],
        actions: [
            { label: 'Save', variant: 'brand', action: 'saveRecord' },
            { label: 'Cancel', variant: 'neutral', action: 'cancel' }
        ]
    };

    accountTableConfig = {
        type: 'table',
        objectApiName: 'Account',
        title: 'Accounts',
        columns: [
            { label: 'Name', fieldName: 'Name', type: 'text', sortable: true },
            { label: 'Phone', fieldName: 'Phone', type: 'phone' },
            { label: 'Website', fieldName: 'Website', type: 'url' },
            {
                type: 'action',
                typeAttributes: {
                    rowActions: [
                        { label: 'Edit', name: 'edit' },
                        { label: 'Delete', name: 'delete' }
                    ]
                }
            }
        ],
        actions: [
            { label: 'New Account', variant: 'brand', action: 'createAccount' }
        ]
    };

    handleFormSave(event) {
        console.log('Account saved:', event.detail);
        this.refreshTable();
    }

    handleEditRecord(event) {
        this.selectedRecordId = event.detail.recordId;
        this.formMode = 'edit';
    }

    refreshTable() {
        const table = this.template.querySelector('recipe-dynamic-table');
        if (table) {
            table.refresh();
        }
    }
}
```

## 🧪 Demo Application

The repository includes a comprehensive demo at `/recipe/salesforceDemo` that showcases:

- Salesforce connection management
- Dynamic form switching (Account/Contact)
- Dynamic table rendering with live data
- SOQL query testing
- Real-time Salesforce integration

## 📚 Field Types & Validation

### Supported Field Types

| Type       | Description                 | Validation               |
| ---------- | --------------------------- | ------------------------ |
| `text`     | Standard text input         | Required, min/max length |
| `email`    | Email input with validation | Email format validation  |
| `tel`      | Phone number input          | Custom phone formatting  |
| `url`      | URL input with validation   | URL format validation    |
| `textarea` | Multi-line text input       | Character limits         |
| `picklist` | Dropdown selection          | Required validation      |
| `checkbox` | Boolean checkbox            | N/A                      |
| `lookup`   | Search-based record lookup  | Required validation      |
| `number`   | Numeric input               | Min/max value validation |
| `date`     | Date picker                 | Date range validation    |

### Custom Validation

```javascript
// In dynamic form component
validateForm() {
    let isValid = true;
    const errors = {};

    this._processedConfig.sections.forEach(section => {
        section.fields.forEach(field => {
            const value = this._formData[field.apiName];

            if (field.required && (!value || value === '')) {
                errors[field.apiName] = 'This field is required';
                isValid = false;
            }

            if (field.type === 'email' && value && !this.isValidEmail(value)) {
                errors[field.apiName] = 'Please enter a valid email address';
                isValid = false;
            }
        });
    });

    return isValid;
}
```

## 🔒 Security Best Practices

### JSForce Configuration

```javascript
// Use sandbox for development
const conn = new jsforce.Connection({
    loginUrl: 'https://test.salesforce.com' // Sandbox
    // loginUrl: 'https://login.salesforce.com' // Production
});
```

### Credential Management

- Never hardcode credentials
- Use environment variables for production
- Implement proper session management
- Consider OAuth 2.0 for production apps

## 🚀 Deployment

### Development

```bash
npm run dev
```

### Production Build

```bash
npm run build
npm start
```

### Environment Configuration

Create `.env` file:

```
SF_LOGIN_URL=https://test.salesforce.com
SF_API_VERSION=58.0
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes following Salesforce coding standards
4. Add tests for new components
5. Submit a pull request

## 📝 License

This project is licensed under the CC0-1.0 License - see the [LICENSE.md](LICENSE.md) file for details.

## 🆘 Support

- **Issues**: Report bugs or request features via GitHub Issues
- **Documentation**: Check the `/src/modules/` directory for component documentation
- **Examples**: Review the demo application in `/recipe/salesforceDemo/`

## 🎉 Success Stories

This framework enables:

- **Rapid Development**: Build Salesforce-integrated apps in minutes
- **Code Reusability**: Copy LWC components directly from Salesforce
- **Metadata-Driven UIs**: Generate complex forms and tables from JSON
- **Authentic Styling**: Match Lightning Experience with SLDS
- **JSForce Integration**: Full Salesforce API access without Apex

---

**Ready to build Lightning-fast OSS applications with Salesforce integration? Get started with the demo and explore the endless possibilities!** ⚡
