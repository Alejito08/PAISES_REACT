import CrudModule from '../components/CrudModule';

export default function CategoriesScreen() {
  return (
    <CrudModule
      title="Categorías"
      endpoint="/categories"
      display="name"
      imageKey="image"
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
          key: 'image',
          label: 'Imagen (URL)',
          type: 'url',
        },
      ]}
    />
  );
}