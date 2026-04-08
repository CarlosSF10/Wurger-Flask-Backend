package com.Wurger.controller;

import com.Wurger.dto.LoginRequestDTO;
import com.Wurger.dto.UsuarioResponseDTO;
import com.Wurger.model.Usuario;
import com.Wurger.repository.UsuarioRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import jakarta.validation.Valid;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;

import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private com.Wurger.service.UsuarioService usuarioService;

    @Autowired
    private com.Wurger.repository.UsuarioInfoRepository usuarioInfoRepository;

    private BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody com.Wurger.dto.RegisterRequestDTO registerRequest,
            BindingResult bindingResult) {

        if (bindingResult.hasErrors()) {
            String errors = bindingResult.getAllErrors().stream()
                    .map(error -> error.getDefaultMessage())
                    .collect(Collectors.joining(", "));
            return ResponseEntity.badRequest().body(errors);
        }

        if (usuarioRepository.findByEmail(registerRequest.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body("El email ya está registrado");
        }

        Usuario usuario = new Usuario();
        usuario.setEmail(registerRequest.getEmail());

        // 🔐 Encriptar contraseña
        usuario.setPassword(passwordEncoder.encode(registerRequest.getPassword()));

        usuario.setRol(Usuario.Rol.Usuario);
        usuario.setEstado(Usuario.Estado.Activo);

        Usuario nuevoUsuario = usuarioService.save(usuario);

        com.Wurger.model.UsuarioInfo info = new com.Wurger.model.UsuarioInfo();
        info.setNombre(registerRequest.getNombre());
        info.setTelefono(registerRequest.getTelefono());
        info.setDireccion(registerRequest.getDireccion());
        info.setUsuario(nuevoUsuario);

        usuarioInfoRepository.save(info);

        return ResponseEntity.ok("Usuario registrado exitosamente");
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequestDTO loginRequest) {

        Usuario usuario = usuarioRepository.findByEmail(loginRequest.getEmail())
                .orElse(null);

        if (usuario == null) {
            return ResponseEntity.status(401).body("Usuario o contraseña incorrectos");
        }

        if (passwordEncoder.matches(loginRequest.getPassword(), usuario.getPassword())) {

            if (usuario.getEstado() == Usuario.Estado.Inactivo) {
                return ResponseEntity.status(403).body("Usuario inactivo.");
            }

            UsuarioResponseDTO response = new UsuarioResponseDTO();
            response.setId(usuario.getId());
            response.setEmail(usuario.getEmail());
            response.setRol(usuario.getRol());
            response.setEstado(usuario.getEstado());

            return ResponseEntity.ok(response);

        } else {

            return ResponseEntity.status(401).body("Usuario o contraseña incorrectos");

        }
    }
}