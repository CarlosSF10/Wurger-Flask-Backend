package com.Wurger.config;

import com.Wurger.model.Usuario;
import com.Wurger.model.UsuarioInfo;
import com.Wurger.model.CategoriaProducto;
import com.Wurger.repository.UsuarioInfoRepository;
import com.Wurger.repository.UsuarioRepository;
import com.Wurger.repository.CategoriaProductoRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.jdbc.core.JdbcTemplate;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private UsuarioInfoRepository usuarioInfoRepository;

    @Autowired
    private com.Wurger.service.UsuarioService usuarioService;

    @Autowired
    private CategoriaProductoRepository categoriaRepository;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {

        ejecutarMigraciones();

        // Crear categorías por defecto
        String[] categorias = { "Comida Rápida", "Bebidas", "Postres", "Acompañamientos" };

        for (String nombreCat : categorias) {

            boolean existe = false;

            for (CategoriaProducto c : categoriaRepository.findAll()) {
                if (c.getNombreCategoria().equalsIgnoreCase(nombreCat)) {
                    existe = true;
                    break;
                }
            }

            if (!existe) {

                CategoriaProducto cat = new CategoriaProducto();
                cat.setNombreCategoria(nombreCat);
                cat.setCantidadCategoria(0);

                categoriaRepository.save(cat);

                System.out.println("✅ Categoría creada: " + nombreCat);
            }
        }

        // Crear administrador por defecto
        if (usuarioRepository.findByEmail("Wurger@admin.com").isEmpty()) {

            Usuario admin = new Usuario();

            admin.setEmail("Wurger@admin.com");

            // 🔐 contraseña encriptada
            admin.setPassword(passwordEncoder.encode("Wurger101010."));

            admin.setRol(Usuario.Rol.Administrador);
            admin.setEstado(Usuario.Estado.Activo);

            Usuario adminGuardado = usuarioService.save(admin);

            UsuarioInfo adminInfo = new UsuarioInfo();

            adminInfo.setNombre("Administrador");
            adminInfo.setTelefono("0000000000");
            adminInfo.setDireccion("Oficina Wurger");
            adminInfo.setUsuario(adminGuardado);

            usuarioInfoRepository.save(adminInfo);

            System.out.println("=================================");
            System.out.println("ADMINISTRADOR CREADO");
            System.out.println("Email: Wurger@admin.com");
            System.out.println("Password: Wurger101010.");
            System.out.println("=================================");

        } else {

            System.out.println("ℹ️ El administrador ya existe");

        }
    }

    private void ejecutarMigraciones() {

        try {

            System.out.println("🔄 Verificando migraciones...");

            Integer existeColumna = jdbcTemplate.queryForObject(
                    "SELECT count(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'detalle_venta' AND COLUMN_NAME = 'id_promocion'",
                    Integer.class);

            if (existeColumna != null && existeColumna == 0) {

                jdbcTemplate.execute("ALTER TABLE detalle_venta ADD COLUMN id_promocion INT NULL");

                jdbcTemplate.execute(
                        "ALTER TABLE detalle_venta ADD CONSTRAINT fk_detalle_venta_promocion FOREIGN KEY (id_promocion) REFERENCES promocion(id_promocion) ON DELETE SET NULL ON UPDATE CASCADE");

                System.out.println("✅ Migración aplicada");

            } else {

                System.out.println("ℹ️ Base de datos actualizada");

            }

        } catch (Exception e) {

            System.out.println("❌ Error en migración");
            e.printStackTrace();

        }
    }
}