package com.badynav.api;

import java.io.IOException;
import java.nio.file.Path;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class BadynavApplication {
    public static void main(String[] args) {
        SpringApplication.run(BadynavApplication.class, args);
    }

    @Bean
    NavigationService navigationService(@Value("${badynav.data-dir}") String folder) throws IOException {
        return new NavigationService(Path.of(folder));
    }
}
