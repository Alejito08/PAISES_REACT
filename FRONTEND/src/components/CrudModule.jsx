
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, }
  from 'react-native';
import api from '../services/api';

const empty = (fields) =>
  Object.fromEntries(fields.map((field) => [field.key, '']));

export default function CrudModule({
  title,
  endpoint,
  fields,
  display,
  subtitle,
  imageKey,
  selectSources = {},
}) {
  const [items, setItems] = useState([]);
  const [sources, setSources] = useState({});
  const [form, setForm] = useState(empty(fields));
  const [editing, setEditing] = useState(null);
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Cargar registros desde la API
  const load = async () => {
    setLoading(true);

    try {
      const response = await api.get(endpoint);
      setItems(response.data?.data || []);

      // Cargar opciones para los campos relacionados
      const loadedSources = {};

      for (const [key, sourceEndpoint] of Object.entries(selectSources)) {
        const sourceResponse = await api.get(sourceEndpoint);
        loadedSources[key] = sourceResponse.data?.data || [];
      }

      setSources(loadedSources);
    } catch (error) {
      Alert.alert(
        'Error',
        error.response?.data?.message ||
        `No fue posible cargar ${title.toLowerCase()}. Revisa la conexión con la API.`
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Abrir formulario para crear
  const openNew = () => {
    setEditing(null);
    setForm(empty(fields));
    setVisible(true);
  };

  // Abrir formulario para editar
  const openEdit = (item) => {
    setEditing(item._id);

    const values = {};

    fields.forEach((field) => {
      const value = item[field.key];

      values[field.key] =
        value && typeof value === 'object' && value._id
          ? value._id
          : value ?? '';
    });

    setForm(values);
    setVisible(true);
  };

  // Guardar registro nuevo o actualizar uno existente
  const save = async () => {
    const requiredMissing = fields.filter(
      (field) =>
        field.required && !String(form[field.key] ?? '').trim()
    );

    if (requiredMissing.length) {
      Alert.alert(
        'Datos incompletos',
        `Completa: ${requiredMissing.map((field) => field.label).join(', ')}`
      );
      return;
    }

    const payload = {};

    fields.forEach((field) => {
      let value = form[field.key];

      if (field.type === 'number' && value !== '') {
        value = Number(value);
      }

      if (field.type === 'boolean') {
        value = value === true || value === 'true';
      }

      payload[field.key] = value === '' ? undefined : value;
    });

    setSaving(true);

    try {
      if (editing) {
        await api.put(`${endpoint}/${editing}`, payload);
      } else {
        await api.post(endpoint, payload);
      }

      setVisible(false);
      await load();

      Alert.alert(
        'Listo',
        `${title} ${editing ? 'actualizado' : 'creado'} correctamente.`
      );
    } catch (error) {
      Alert.alert(
        'No se pudo guardar',
        error.response?.data?.message ||
        'Revisa los datos y la conexión.'
      );
    } finally {
      setSaving(false);
    }
  };

  // Eliminar registro
  const remove = (item) => {
    Alert.alert(
      `Eliminar ${title.toLowerCase()}`,
      `¿Deseas eliminar "${item[display]}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.delete(`${endpoint}/${item._id}`);
              await load();
            } catch (error) {
              Alert.alert(
                'No se pudo eliminar',
                error.response?.data?.message ||
                'El registro podría estar relacionado con otros datos.'
              );
            }
          },
        },
      ]
    );
  };

  // Dibujar los campos del formulario
  const renderField = (field) => {
    const value = form[field.key] ?? '';

    if (field.type === 'select') {
      const options = sources[field.source] || [];

      return (
        <View key={field.key} style={styles.selectWrap}>
          <Text style={styles.label}>
            {field.label}{field.required ? ' *' : ''}
          </Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {options.map((option) => (
              <Pressable
                key={option._id}
                style={[
                  styles.option,
                  value === option._id && styles.optionSelected,
                ]}
                onPress={() =>
                  setForm((previous) => ({
                    ...previous,
                    [field.key]: option._id,
                  }))
                }
              >
                <Text
                  style={[
                    styles.optionText,
                    value === option._id && styles.optionTextSelected,
                  ]}
                >
                  {option.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {!options.length && (
            <Text style={styles.hint}>
              No hay opciones disponibles. Crea primero estos registros.
            </Text>
          )}
        </View>
      );
    }

    if (field.type === 'boolean') {
      const selected = value === true || value === 'true';

      return (
        <View key={field.key} style={styles.field}>
          <Text style={styles.label}>{field.label}</Text>

          <Pressable
            style={styles.option}
            onPress={() =>
              setForm((previous) => ({
                ...previous,
                [field.key]: selected ? 'false' : 'true',
              }))
            }
          >
            <Text>
              {selected ? '✓ Disponible' : 'No disponible'}
            </Text>
          </Pressable>
        </View>
      );
    }

    return (
      <View key={field.key} style={styles.field}>
        <Text style={styles.label}>
          {field.label}{field.required ? ' *' : ''}
        </Text>

        <TextInput
          style={[
            styles.input,
            field.type === 'textarea' && styles.textarea,
          ]}
          value={String(value)}
          onChangeText={(text) =>
            setForm((previous) => ({
              ...previous,
              [field.key]: text,
            }))
          }
          placeholder={field.placeholder || field.label}
          keyboardType={
            field.type === 'number' ? 'decimal-pad' : 'default'
          }
          multiline={field.type === 'textarea'}
          autoCapitalize={field.type === 'url' ? 'none' : 'sentences'}
        />
      </View>
    );
  };

  // Dibujar cada tarjeta

  const renderItem = ({ item }) => {
    // Utilizar la URL ingresada manualmente, si existe
    const manualImage =
      typeof item[imageKey] === 'string'
        ? item[imageKey].trim()
        : '';

    // Obtener el código del país: CO, ES, IT, JP, MX...
    const countryCode = String(item.code || '').trim().toLowerCase();

    // Generar automáticamente la URL de la bandera
    const automaticImage = countryCode
      ? `https://flagcdn.com/w160/${countryCode}.png`
      : '';

    // Priorizar la imagen personalizada
    const imageUri = manualImage || automaticImage;

    return (
      <View style={styles.card}>

        {/* Imagen circular del país */}
        {imageUri ? (
          <Image
            source={{ uri: imageUri }}
            style={styles.thumb}
            resizeMode="cover"
            onError={() => {
              console.log('No se pudo cargar la imagen:', imageUri);
            }}
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.placeholderText}>
              Sin imagen
            </Text>
          </View>
        )}

        {/* Información del país */}
        <View style={styles.cardBody}>
          <Text style={styles.cardTitle}>
            {item[display] || 'Registro'}
          </Text>

          {fields
            .filter(
              (field) =>
                field.key !== display &&
                field.key !== imageKey
            )
            .map((field) => {
              let value = item[field.key];

              if (value && typeof value === 'object') {
                value = value.name || value._id;
              }

              return value !== undefined &&
                value !== null &&
                value !== '' ? (
                <Text style={styles.cardSub} key={field.key}>
                  {field.label}: {String(value)}
                </Text>
              ) : null;
            })}
        </View>

        {/* Botones */}
        <View style={styles.actions}>
          <Pressable onPress={() => openEdit(item)}>
            <Text style={styles.edit}>Editar</Text>
          </Pressable>

          <Pressable onPress={() => remove(item)}>
            <Text style={styles.delete}>Eliminar</Text>
          </Pressable>
        </View>

      </View>
    );
  };


  return (
    <View style={styles.container}>
      <View style={styles.top}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.sub}>
          {subtitle || 'Administra los registros conectados a la API.'}
        </Text>
      </View>

      <Pressable style={styles.primary} onPress={openNew}>
        <Text style={styles.primaryText}>＋ Nuevo registro</Text>
      </Pressable>

      {loading ? (
        <ActivityIndicator style={{ margin: 24 }} size="large" />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.empty}>
              No hay registros todavía.
            </Text>
          }
          renderItem={renderItem}
        />
      )}

      {/* Formulario de creación y edición */}
      <Modal visible={visible} animationType="slide">
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {editing ? 'Editar' : 'Nuevo'} registro
            </Text>

            <Pressable onPress={() => setVisible(false)}>
              <Text style={styles.close}>Cerrar</Text>
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ padding: 18 }}
          >
            {fields.map(renderField)}

            <Pressable
              disabled={saving}
              style={[
                styles.primary,
                saving && { opacity: 0.6 },
              ]}
              onPress={save}
            >
              {saving ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text style={styles.primaryText}>Guardar</Text>
              )}
            </Pressable>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f6f8',
  },

  top: {
    backgroundColor: '#102a43',
    padding: 20,
  },

  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#fff',
  },

  sub: {
    color: '#d9e2ec',
    marginTop: 5,
  },

  primary: {
    backgroundColor: '#1677d2',
    padding: 14,
    margin: 14,
    borderRadius: 10,
    alignItems: 'center',
  },

  primaryText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },

  list: {
    paddingHorizontal: 14,
    paddingBottom: 25,
  },

  empty: {
    textAlign: 'center',
    margin: 25,
    color: '#627d98',
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    elevation: 2,
  },

  // Imagen circular
  thumb: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#e5e7eb',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },

  // Círculo que se muestra cuando todavía no hay URL
  imagePlaceholder: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },

  placeholderText: {
    color: '#52606d',
    fontSize: 10,
    textAlign: 'center',
  },

  cardBody: {
    flex: 1,
  },

  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#102a43',
  },

  cardSub: {
    fontSize: 13,
    color: '#52606d',
    marginTop: 4,
  },

  actions: {
    gap: 12,
    alignItems: 'flex-end',
  },

  edit: {
    color: '#1677d2',
    fontWeight: 'bold',
  },

  delete: {
    color: '#d64545',
    fontWeight: 'bold',
  },

  modal: {
    flex: 1,
    backgroundColor: '#f4f6f8',
  },

  modalHeader: {
    padding: 16,
    backgroundColor: '#102a43',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  modalTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },

  close: {
    color: '#fff',
  },

  field: {
    marginBottom: 15,
  },

  label: {
    fontWeight: '600',
    color: '#243b53',
    marginBottom: 6,
  },

  input: {
    borderWidth: 1,
    borderColor: '#bcccdc',
    borderRadius: 9,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 44,
  },

  textarea: {
    minHeight: 90,
    textAlignVertical: 'top',
  },

  selectWrap: {
    marginBottom: 16,
  },

  option: {
    padding: 11,
    marginRight: 8,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#bcccdc',
    backgroundColor: '#fff',
  },

  optionSelected: {
    backgroundColor: '#1677d2',
    borderColor: '#1677d2',
  },

  optionText: {
    color: '#243b53',
  },

  optionTextSelected: {
    color: '#fff',
  },

  hint: {
    color: '#627d98',
    marginTop: 8,
  },
});
