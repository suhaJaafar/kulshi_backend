/**
* JetBrains Space Automation
* For more info, see https://www.jetbrains.com/help/space/automation.html
*/

job("Check: Code") {
    startOn {
        gitPush {
            anyRefMatching {
                +"refs/merge/*/head"
            }
        }
    }

    container(displayName = "Lint and build", image = "node:20-alpine") {
        shellScript(displayName = "Install, lint and build") {
            content = """
                echo
          	    echo ------------------------
          	    echo ☁️ Install pnpm globally
          	    echo ------------------------
                npm i -g pnpm

           	    echo
           	    echo ------------------------
                echo 📦 Install npm dependencies
                echo ------------------------
                pnpm install --frozen-lockfile

                echo
                echo ------------------------
                echo 💅 Run prettier
                echo ------------------------
                pnpm format:check
                echo Prettier check completed successfully 🎉

                echo
                echo ------------------------
                echo ✅ Run lint
                echo ------------------------
                pnpm lint:check
                echo Lint completed successfully 🎉

                echo
                echo ------------------------
                echo 🔨 Build the project
                echo ------------------------
                pnpm build
                echo Build completed successfully 🎉
            """
        }
    }
}

job("Check: Docker") {
    startOn {
        gitPush {
            anyRefMatching {
                +"refs/merge/*/head"
            }
        }
    }

    host("Build artifacts and a Docker image") {
        env["HUB_USER"] = "{{ project:DIGITALOCEAN_API_KEY }}"
        env["HUB_TOKEN"] = "{{ project:DIGITALOCEAN_API_KEY }}"
        env["PLATFORM_ADMIN_PANEL"] = "{{ project:PLATFORM_ADMIN_PANEL }}"
        env["PLATFORM_BACKEND"] = "{{ project:PLATFORM_BACKEND }}"
        env["PLATFORM_FRONTEND"] = "{{ project:PLATFORM_FRONTEND }}"

        dockerBuildPush {
            labels["vendor"] = "sudogists"
            args["PLATFORM_BACKEND"] = "${'$'}PLATFORM_BACKEND"
            args["PLATFORM_FRONTEND"] = "${'$'}PLATFORM_FRONTEND"
            args["PLATFORM_ADMIN_PANEL"] = "${'$'}PLATFORM_ADMIN_PANEL"
            push = false
        }
    }
}

job("Deploy") {
    startOn {
        gitPush {
            anyBranchMatching {
                +"main"
            }
        }
    }

    container(displayName = "Connect to deployments", image = "amazoncorretto:17-alpine") {
        kotlinScript { api ->
            api.space().projects.automation.deployments.start(
                project = api.projectIdentifier(),
                targetIdentifier = TargetIdentifier.Key("kulshi-backend"),
                version = (api.executionNumber() + 200).toString(),
                syncWithAutomationJob = true
            )
        }
    }

    host("Build artifacts and a Docker image") {
        env["HUB_USER"] = "{{ project:DIGITALOCEAN_API_KEY }}"
        env["HUB_TOKEN"] = "{{ project:DIGITALOCEAN_API_KEY }}"
        env["PLATFORM_ADMIN_PANEL"] = "{{ project:PLATFORM_ADMIN_PANEL }}"
        env["PLATFORM_BACKEND"] = "{{ project:PLATFORM_BACKEND }}"
        env["PLATFORM_FRONTEND"] = "{{ project:PLATFORM_FRONTEND }}"

        shellScript {
            content = """
                docker login registry.digitalocean.com --username ${'$'}HUB_USER --password "${'$'}HUB_TOKEN"
            """
        }

        dockerBuildPush {
            labels["vendor"] = "sudogists"
            args["PLATFORM_BACKEND"] = "${'$'}PLATFORM_BACKEND"
            args["PLATFORM_FRONTEND"] = "${'$'}PLATFORM_FRONTEND"
            args["PLATFORM_ADMIN_PANEL"] = "${'$'}PLATFORM_ADMIN_PANEL"

            tags {
                +"registry.digitalocean.com/kulshi/kulshi-backend:1.1.${"$"}JB_SPACE_EXECUTION_NUMBER"
                +"registry.digitalocean.com/kulshi/kulshi-backend:latest"
            }
        }
    }
}
