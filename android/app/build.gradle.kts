import groovy.json.JsonSlurper

plugins { id("com.android.application") }

// L'adresse du site vient de site.json, à la racine du dépôt.
val site = (System.getenv("EMERALD_SITE") ?: (JsonSlurper().parse(rootDir.resolve("../site.json")) as Map<*, *>)["adresse"].toString()).trimEnd('/')
val cle: String? = System.getenv("EMERALD_KEYSTORE")

android {
    namespace = "app.emerald.android"
    compileSdk = 35
    defaultConfig {
        applicationId = "app.emerald.android"
        minSdk = 26
        targetSdk = 35
        versionCode = (System.getenv("GITHUB_RUN_NUMBER") ?: "1").toInt()
        versionName = "0.2.0"
        buildConfigField("String", "SITE", "\"$site\"")
        manifestPlaceholders["clair"] = if (site.startsWith("http://")) "true" else "false" // http : essais seulement
    }
    signingConfigs {
        if (cle != null) create("fixe") {
            storeFile = file(cle); storePassword = System.getenv("EMERALD_KEYSTORE_PASSWORD"); keyAlias = "emerald"; keyPassword = System.getenv("EMERALD_KEYSTORE_PASSWORD")
        }
    }
    buildTypes { release { isMinifyEnabled = false; signingConfig = signingConfigs.findByName("fixe") ?: signingConfigs.getByName("debug") } }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
    buildFeatures { buildConfig = true }
}
