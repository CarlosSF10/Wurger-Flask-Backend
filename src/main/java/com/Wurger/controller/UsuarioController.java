package com.Wurger.controller;

import com.Wurger.dto.UsuarioResponseDTO;
import com.Wurger.model.Usuario;
import com.Wurger.service.UsuarioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    @Autowired
    private UsuarioService usuarioService;

    private BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    // GET all
    @GetMapping
    public List<UsuarioResponseDTO> getAll() {
        return usuarioService.findAll().stream().map(usuario -> {
            UsuarioResponseDTO dto = new UsuarioResponseDTO();
            dto.setId(usuario.getId());
            dto.setEmail(usuario.getEmail());
            dto.setRol(usuario.getRol());
            dto.setEstado(usuario.getEstado());
            return dto;
        }).collect(Collectors.toList());
    }

    // GET by id
    @GetMapping("/{id}")
    public ResponseEntity<UsuarioResponseDTO> getById(@PathVariable Integer id) {
        return usuarioService.findById(id)
                .map(usuario -> {
                    UsuarioResponseDTO dto = new UsuarioResponseDTO();
                    dto.setId(usuario.getId());
                    dto.setEmail(usuario.getEmail());
                    dto.setRol(usuario.getRol());
                    dto.setEstado(usuario.getEstado());
                    return ResponseEntity.ok(dto);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // CREATE
    @PostMapping
    public ResponseEntity<UsuarioResponseDTO> create(@RequestBody Usuario usuario) {

        // 🔐 Encriptar contraseña
        usuario.setPassword(passwordEncoder.encode(usuario.getPassword()));

        Usuario nuevoUsuario = usuarioService.save(usuario);

        UsuarioResponseDTO dto = new UsuarioResponseDTO();
        dto.setId(nuevoUsuario.getId());
        dto.setEmail(nuevoUsuario.getEmail());
        dto.setRol(nuevoUsuario.getRol());
        dto.setEstado(nuevoUsuario.getEstado());

        return ResponseEntity.ok(dto);
    }

    // UPDATE
    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Integer id, @RequestBody Usuario usuarioDetails) {
        try {
            Usuario actualizado = usuarioService.update(id, usuarioDetails);

            UsuarioResponseDTO dto = new UsuarioResponseDTO();
            dto.setId(actualizado.getId());
            dto.setEmail(actualizado.getEmail());
            dto.setRol(actualizado.getRol());
            dto.setEstado(actualizado.getEstado());

            return ResponseEntity.ok(dto);

        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // DELETE
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        if (usuarioService.delete(id)) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}