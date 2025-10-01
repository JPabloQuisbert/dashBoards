// Cargar equipos al iniciar
document.addEventListener('DOMContentLoaded', () => {
  cargarEquipos();
});

// Manejar registro de equipos
document.getElementById('formRegistro').addEventListener('submit', async (e) => {
  e.preventDefault();

  const form = e.target;
  const formData = new FormData(form);

  const res = await fetch('/api/equipos', {
    method: 'POST',
    body: formData
  });

  if (res.ok) {
    const equipo = await res.json();
    alert(`✅ Equipo "${equipo.nombre}" registrado correctamente.`);
    form.reset();
    cargarEquipos();
  } else {
    alert('❌ Error al registrar equipo.');
  }
});

// Mostrar lista de equipos
async function cargarEquipos() {
  const res = await fetch('/api/equipos');
  const equipos = await res.json();

  const contenedor = document.getElementById("team-list");
  contenedor.innerHTML = '';

  if (equipos.length === 0) {
    contenedor.innerHTML = `<div class="text-center text-muted">No hay equipos registrados.</div>`;
    return;
  }

  equipos.forEach(eq => {
    const div = document.createElement("div");
    div.className = "list-group-item d-flex align-items-center justify-content-between";

    div.innerHTML = `
      <div class="d-flex align-items-center">
        <img src="${eq.imagen || 'https://via.placeholder.com/40'}"
             style="width:40px; height:40px; object-fit:cover; border-radius:50%; margin-right:10px;">
        <strong>${eq.nombre}</strong>
      </div>
      <div>
        <button class="btn btn-sm btn-warning me-2" onclick="editarEquipo('${eq.id}')">Editar</button>
        <button class="btn btn-sm btn-danger" onclick="eliminarEquipo('${eq.id}')">Eliminar</button>
      </div>
    `;
    contenedor.appendChild(div);
  });
}

// Editar equipo (solo cambiar nombre e imagen)
async function editarEquipo(id) {
  const nuevoNombre = prompt("Nuevo nombre del equipo:");
  if (!nuevoNombre) return;

  const inputArchivo = document.createElement('input');
  inputArchivo.type = 'file';
  inputArchivo.accept = 'image/*';
  inputArchivo.click();

  inputArchivo.onchange = async () => {
    const formData = new FormData();
    formData.append('nombre', nuevoNombre);
    if (inputArchivo.files.length > 0) {
      formData.append('imagen', inputArchivo.files[0]);
    }

    const res = await fetch(`/api/equipos/${id}`, {
      method: 'PUT',
      body: formData
    });

    if (res.ok) {
      cargarEquipos();
    } else {
      alert('❌ Error al editar equipo.');
    }
  };
}

// Eliminar equipo
async function eliminarEquipo(id) {
  if (!confirm("¿Estás seguro de que quieres eliminar este equipo?")) return;

  const res = await fetch(`/api/equipos/${id}`, {
    method: 'DELETE'
  });

  if (res.ok) {
    cargarEquipos();
  } else {
    alert('❌ Error al eliminar equipo.');
  }
}
