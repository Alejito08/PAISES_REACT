import CrudModule from '../components/CrudModule';

export default function ProductsScreen() {
  return (
    <CrudModule
      title="Productos"
      endpoint="/products"
      display="name"
      imageKey="image"
      selectSources={{
        countries: '/countries',
        categories: '/categories',
      }}
      fields={[
        {
          key: 'name',
          label: 'Nombre',
          required: true,
        },
        {
          key: 'description',
          label: 'Descripción',
          type: 'textarea',
        },
        {
          key: 'price',
          label: 'Precio',
          type: 'number',
          required: true,
        },
        {
          key: 'image',
          label: 'Imagen (URL)',
          type: 'url',
        },
        {
          key: 'available',
          label: 'Disponibilidad',
          type: 'boolean',
        },
        {
          key: 'country',
          label: 'País',
          type: 'select',
          source: 'countries',
          required: true,
        },
        {
          key: 'category',
          label: 'Categoría',
          type: 'select',
          source: 'categories',
          required: true,
        },
      ]}
    />
  );
}