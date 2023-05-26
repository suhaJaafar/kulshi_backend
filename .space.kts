/**
* JetBrains Space Automation
* For more info, see https://www.jetbrains.com/help/space/automation.html
*/

job("Build check") {
    startOn {
        gitPush {
            anyBranch()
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
