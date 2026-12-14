plugins {
    id("com.android.application")
}

val appUrl: String = (
    System.getenv("APP_URL")?.takeIf { it.isNotBlank() }
        ?: (project.findProperty("APP_URL") as String?)?.takeIf { it.isNotBlank() }
        ?: "https://ais-pre-rz6vfuok2sqchfh3ltuwl6-599024891097.europe-west2.run.app"
)

android {
    namespace = "com.linguadaily.web"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.linguadaily.web"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0"

        buildConfigField("String", "APP_URL", "\"${appUrl.replace("\"", "\\\"")}\"")
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
    }

    buildFeatures {
        buildConfig = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
