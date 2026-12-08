import javax.inject.Inject
import org.gradle.api.file.DirectoryProperty
import org.gradle.api.file.FileSystemOperations
import org.gradle.api.file.RegularFileProperty
import org.gradle.api.tasks.InputDirectory
import org.gradle.api.tasks.InputFile
import org.gradle.api.tasks.OutputDirectory
import org.gradle.api.tasks.PathSensitive
import org.gradle.api.tasks.PathSensitivity
import org.gradle.api.tasks.TaskAction
import org.gradle.process.ExecOperations

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

abstract class BundleStartupAssets @Inject constructor(
    private val executor: ExecOperations,
    private val files: FileSystemOperations
) : DefaultTask() {
    @get:InputDirectory
    @get:PathSensitive(PathSensitivity.RELATIVE)
    abstract val sourceDirectory: DirectoryProperty

    @get:InputFile
    @get:PathSensitive(PathSensitivity.NONE)
    abstract val bundler: RegularFileProperty

    @get:OutputDirectory
    abstract val outputDirectory: DirectoryProperty

    @TaskAction
    fun bundle() {
        val output = outputDirectory.get().asFile
        files.delete { delete(output) }
        executor.exec {
            executable = File(System.getProperty("java.home"), "bin/java").path
            args(bundler.get().asFile, sourceDirectory.get().asFile, output)
        }
    }
}

val bundleStartupAssets = tasks.register<BundleStartupAssets>("bundleStartupAssets") {
    sourceDirectory.set(layout.projectDirectory.dir("src/main/assets"))
    bundler.set(rootProject.layout.projectDirectory.file("tools/BundleAssets.java"))
}

android {
    sourceSets["main"].assets.setSrcDirs(emptyList<String>())

    namespace = "com.systemrpg.productivity"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.systemrpg.productivity.alpha"
        minSdk = 23
        targetSdk = 35
        val runNumber = System.getenv("VERSION_CODE")?.toIntOrNull() ?: 1
        versionCode = runNumber
        versionName = "1.0.$runNumber-alpha"
    }

    signingConfigs {
        create("release") {
            storeFile = file("release-key.jks")
            storePassword = System.getenv("KEYSTORE_PASSWORD")
            keyAlias = System.getenv("KEY_ALIAS")
            keyPassword = System.getenv("KEY_PASSWORD")
        }
    }

    buildTypes {
        // Both build types use the dedicated Alpha application ID. Use signed release for upgrades.
        getByName("debug") {
            versionNameSuffix = "-debug"
        }
        getByName("release") {
            signingConfig = signingConfigs.getByName("release")
            isMinifyEnabled = false
        }
    }
}

androidComponents {
    onVariants { variant ->
        variant.sources.assets?.addGeneratedSourceDirectory(bundleStartupAssets, BundleStartupAssets::outputDirectory)
    }
}

dependencies {
    implementation("androidx.activity:activity-ktx:1.10.0")
}
