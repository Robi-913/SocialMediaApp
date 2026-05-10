package com.example.demo;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Disabled;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
@Disabled("Requires local PostgreSQL and Neo4j test infrastructure")
class DemoApplicationTests {

	@Test
	void contextLoads() {
	}

}
