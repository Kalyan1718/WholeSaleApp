package com.harinifoods.wholesale;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class WholesalesappApplication {

	public static void main(String[] args) {
		SpringApplication.run(WholesalesappApplication.class, args);
	}

}
