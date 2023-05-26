/**
* JetBrains Space Automation
* For more info, see https://www.jetbrains.com/help/space/automation.html
*/

job("Build check") {
    startOn {
        codeReviewOpened {
            branchToCheckout = CodeReviewBranch.MERGE_REQUEST_SOURCE
        }
    }

    container(displayName = "Lint and build", image = "node:18-alpine") {
        shellScript(displayName = "Install, lint and build") {
            content = """
                echo
          	    echo ------------------------
          	    echo 📦 Install pnpm globally
          	    echo ------------------------
                npm i -g pnpm

           	    echo
           	    echo ------------------------
                echo 📦 Install npm dependencies
                echo ------------------------
                pnpm install --frozen-lockfile

                echo
                echo ------------------------
                echo ✅ Run prettier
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

job("Build and push Docker") {
    startOn {
        gitPush {
            anyBranchMatching {
                +"main"
            }
        }
    }

    container("amazoncorretto:17-alpine") {
        kotlinScript { api ->
            api.space().projects.automation.deployments.start(
                project = api.projectIdentifier(),
                targetIdentifier = TargetIdentifier.Key("kulshi-backend"),
                version = "1.0.${"$"}JB_SPACE_EXECUTION_NUMBER",
                syncWithAutomationJob = true
            )
        }
    }

    host("Build artifacts and a Docker image") {
        env["HUB_USER"] = "{{ project:DIGITALOCEAN_API_KEY }}"
        env["HUB_TOKEN"] = "{{ project:DIGITALOCEAN_API_KEY }}"

        shellScript {
            content = """
                docker login registry.digitalocean.com --username ${'$'}HUB_USER --password "${'$'}HUB_TOKEN"
            """
        }

        dockerBuildPush {
            labels["vendor"] = "sudogists"
            tags {
                +"registry.digitalocean.com/kulshi/kulshi-backend:1.0.${"$"}JB_SPACE_EXECUTION_NUMBER"
                +"registry.digitalocean.com/kulshi/kulshi-backend:latest"
            }
        }
    }
}
