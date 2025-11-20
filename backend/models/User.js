'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    static associate(models) {
      // Only add associations if the models exist
      if (models.AlumniProfile) {
        User.hasOne(models.AlumniProfile, {
          foreignKey: 'user_id',
          as: 'profile'
        });
      }
      // Comment out other associations for now
      // if (models.Post) {
      //   User.hasMany(models.Post, {
      //     foreignKey: 'author_id',
      //     as: 'posts'
      //   });
      // }
    }
  }
  
  User.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true
      }
    },
    password_hash: {
      type: DataTypes.STRING,
      allowNull: false
    },
    first_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    last_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    role: {
      type: DataTypes.ENUM('alumni', 'student', 'faculty', 'admin'),
      defaultValue: 'alumni'
    },
    is_verified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    verification_token: {
      type: DataTypes.STRING
    },
    reset_token: {
      type: DataTypes.STRING
    },
    reset_token_expires: {
      type: DataTypes.DATE
    },
    last_login: {
      type: DataTypes.DATE
    }
  }, {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    underscored: true,
    timestamps: true
  });
  
  return User;
};
