import type { CollectionConfig } from 'payload';

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Szerkesztő', plural: 'Szerkesztők' },
  auth: true,
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'email'] },
  fields: [
    { name: 'name', type: 'text', required: true, label: 'Név' },
    {
      name: 'role',
      type: 'select',
      label: 'Szerepkör',
      defaultValue: 'editor',
      options: [
        { label: 'Szerkesztő', value: 'editor' },
        { label: 'Adminisztrátor', value: 'admin' },
      ],
    },
  ],
};
