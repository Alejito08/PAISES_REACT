import CrudModule from '../components/CrudModule';

export default function CountriesScreen() {
  return (
    <CrudModule
      title="Países"
      endpoint="/countries"
      display="name"
      imageKey="image"
      fields={[
        {
          key: 'name',
          label: 'Nombre del país',
          required: true,
        },
        {
          key: 'code',
          label: 'Código',
          required: true,
        },
        {
          key: 'flag',
          label: 'Bandera',
        },
        {
          key: 'image',
          label: 'URL de la imagen',
          type: 'url',
        },
      ]}
    />
  );
}